'use client';
import { useActionState, useRef, useState } from 'react';
import Link from 'next/link';
import { saveProduct, deleteProduct } from '@/app/admin/actions';
import { CATEGORIES } from '@/lib/store';

const money = c => (c == null ? '' : (c / 100).toFixed(2).replace('.', ','));

// Reduz a foto no navegador antes de enviar (máx. 1600 px, JPEG).
async function shrink(file) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Use fotos JPG, PNG ou WebP.');
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  if (scale === 1 && file.size < 900_000) return file;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));
  return new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' });
}

export default function ProductForm({ product: p = {} }) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState(p.images || []);
  const [uploading, setUploading] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef();

  async function upload(files) {
    setUploadError('');
    for (const f of [...files].slice(0, 12 - images.length)) {
      setUploading(n => n + 1);
      try {
        const body = new FormData();
        body.append('file', await shrink(f));
        const res = await fetch('/api/admin/upload', { method: 'POST', body });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Falha no envio.');
        setImages(list => [...list, data.url]);
      } catch (e) {
        setUploadError(e.message);
      } finally {
        setUploading(n => n - 1);
      }
    }
  }
  const move = (i, d) => setImages(list => {
    const a = [...list]; const j = i + d;
    if (j < 0 || j >= a.length) return a;
    [a[i], a[j]] = [a[j], a[i]]; return a;
  });

  return (
    <>
      <form action={action}>
        <input type="hidden" name="id" value={p.id || ''} />
        <input type="hidden" name="images" value={JSON.stringify(images)} />
        <div className="form-grid">
          <div>
            <div className="panel">
              <h2>Informações</h2>
              <div className="fields">
                <div className="field full"><label htmlFor="name">Nome do produto</label><input id="name" name="name" defaultValue={p.name} required maxLength={200} /></div>
                <div className="field"><label htmlFor="category">Categoria</label>
                  <select id="category" name="category" defaultValue={p.category || 'filamento'}>
                    {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>
                <div className="field"><label htmlFor="badge">Selo (opcional)</label><input id="badge" name="badge" defaultValue={p.badge} placeholder="Ex.: Lançamento, -15%" maxLength={30} /></div>
                <div className="field full"><label htmlFor="description">Descrição</label><textarea id="description" name="description" defaultValue={p.description} placeholder="Características, especificações, o que vem na caixa..." /></div>
                <div className="field full"><label htmlFor="slug">Endereço da página (opcional)</label><input id="slug" name="slug" defaultValue={p.slug} placeholder="gerado a partir do nome" /><small>/produto/{p.slug || 'nome-do-produto'}</small></div>
              </div>
            </div>

            <div className="panel">
              <h2>Fotos</h2>
              <div className="photos">
                {images.map((src, i) => (
                  <div className="photo" key={src}>
                    {i === 0 ? <span className="cover">Capa</span> : null}
                    <img src={src} alt={`Foto ${i + 1}`} />
                    <div className="tools">
                      <span>
                        <button type="button" onClick={() => move(i, -1)} aria-label="Mover para a esquerda">←</button>{' '}
                        <button type="button" onClick={() => move(i, 1)} aria-label="Mover para a direita">→</button>
                      </span>
                      <button type="button" onClick={() => setImages(l => l.filter(u => u !== src))}>Remover</button>
                    </div>
                  </div>
                ))}
                {images.length < 12 ? (
                  <div className={'drop' + (over ? ' over' : '')} role="button" tabIndex={0}
                       onClick={() => input.current.click()} onKeyDown={e => e.key === 'Enter' && input.current.click()}
                       onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
                       onDrop={e => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}>
                    {uploading ? `Enviando ${uploading} foto(s)...` : '+ Adicionar fotos (clique ou arraste)'}
                  </div>
                ) : null}
              </div>
              <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e => { upload(e.target.files); e.target.value = ''; }} />
              {uploadError ? <p className="alert" style={{ marginTop: 10 }}>{uploadError}</p> : null}
              <p className="field"><small>A primeira foto é a capa. Até 12 fotos.</small></p>
            </div>
          </div>

          <div>
            <div className="panel">
              <h2>Preço e estoque</h2>
              <div className="fields">
                <div className="field"><label htmlFor="price">Preço (R$)</label><input id="price" name="price" defaultValue={money(p.price_cents)} required inputMode="decimal" placeholder="99,90" /></div>
                <div className="field"><label htmlFor="old_price">Preço “de” (R$)</label><input id="old_price" name="old_price" defaultValue={money(p.old_price_cents)} inputMode="decimal" placeholder="opcional" /></div>
                <div className="field full"><label htmlFor="stock">Estoque (unidades)</label><input id="stock" name="stock" type="number" min="0" defaultValue={p.stock ?? 10} /></div>
              </div>
            </div>
            <div className="panel">
              <h2>Embalagem (para o frete)</h2>
              <div className="fields">
                <div className="field"><label htmlFor="weight_g">Peso (g)</label><input id="weight_g" name="weight_g" type="number" min="1" defaultValue={p.weight_g ?? 1000} /></div>
                <div className="field"><label htmlFor="length_cm">Comprimento (cm)</label><input id="length_cm" name="length_cm" type="number" min="1" defaultValue={p.length_cm ?? 20} /></div>
                <div className="field"><label htmlFor="width_cm">Largura (cm)</label><input id="width_cm" name="width_cm" type="number" min="1" defaultValue={p.width_cm ?? 20} /></div>
                <div className="field"><label htmlFor="height_cm">Altura (cm)</label><input id="height_cm" name="height_cm" type="number" min="1" defaultValue={p.height_cm ?? 10} /></div>
              </div>
            </div>
            <div className="panel" style={{ display: 'grid', gap: 12 }}>
              <h2>Exibição</h2>
              <label className="check"><input type="checkbox" name="active" defaultChecked={p.active ?? true} /> À venda na loja</label>
              <label className="check"><input type="checkbox" name="featured" defaultChecked={p.featured ?? false} /> Destacar no topo da vitrine</label>
              <div className="field"><label htmlFor="color">Cor da ilustração (quando não há foto)</label><input id="color" name="color" type="color" defaultValue={p.color || '#ff6a13'} style={{ height: 44, padding: 4 }} /></div>
            </div>
          </div>
        </div>
        {state?.error ? <p className="alert" style={{ marginTop: 16 }}>{state.error}</p> : null}
        <div className="save-bar">
          <Link href="/admin" className="btn ghost">Cancelar</Link>
          <button className="btn" disabled={pending || uploading > 0}>{pending ? 'Salvando...' : 'Salvar produto'}</button>
        </div>
      </form>
      {p.id ? (
        <form action={deleteProduct} onSubmit={e => { if (!window.confirm('Excluir este produto? Isso não pode ser desfeito.')) e.preventDefault(); }} style={{ marginTop: 10, textAlign: 'right' }}>
          <input type="hidden" name="id" value={p.id} />
          <button className="btn danger">Excluir produto</button>
        </form>
      ) : null}
    </>
  );
}
