import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  Check,
  ImagePlus,
  LoaderCircle,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { categories } from '../../data';
import { api, ApiError, resolveMediaUrl, type SellerProductInput } from '../../lib/api';
import { cx } from '../../lib/format';
import { useSeller } from '../../store/SellerContext';
import { useShop } from '../../store/ShopContext';
import type { SellerProduct } from '../../types';

const MAX_IMAGE_BYTES = 3 * 1024 * 1024;
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];

interface ProductForm {
  name: string;
  brand: string;
  categorySlug: string;
  unit: string;
  price: string;
  mrp: string;
  stock: string;
  cost: string;
  description: string;
  tags: string;
  imageUrl: string;
  active: boolean;
}

const emptyForm: ProductForm = {
  name: '',
  brand: '',
  categorySlug: categories[0]?.slug || '',
  unit: '1 pack',
  price: '',
  mrp: '',
  stock: '0',
  cost: '',
  description: '',
  tags: '',
  imageUrl: '',
  active: true,
};

export function SellerProductEditorPage() {
  const { productId } = useParams();
  const editing = Boolean(productId);
  const navigate = useNavigate();
  const { shopId } = useSeller();
  const { notify } = useShop();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const loadedStock = useRef(0);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!editing || !productId || !shopId) return;
    setLoading(true);
    try {
      const result = await api.seller.products.get(productId, shopId);
      const product: SellerProduct = result.product;
      loadedStock.current = product.stock ?? 0;
      setForm({
        name: product.name || '',
        brand: product.brand || '',
        categorySlug: product.categorySlug || categories[0]?.slug || '',
        unit: product.unit || '1 pack',
        price: String(product.price ?? ''),
        mrp: String(product.mrp ?? ''),
        stock: String(product.stock ?? 0),
        cost: product.cost === null || product.cost === undefined ? '' : String(product.cost),
        description: product.description || '',
        tags: (product.tags || []).join(', '),
        imageUrl: product.imageUrl || product.images?.[0] || '',
        active: product.active !== false,
      });
      setLoadError(null);
    } catch (cause) {
      setLoadError(cause instanceof ApiError ? cause.message : 'Could not load this product');
    } finally {
      setLoading(false);
    }
  }, [editing, productId, shopId]);

  useEffect(() => {
    void load();
  }, [load]);

  const update = <K extends keyof ProductForm>(key: K, value: ProductForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const pickImage = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (!allowedImageTypes.includes(file.type)) {
      setUploadError('Choose a JPEG, PNG or WebP image.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError('That image is larger than 3 MB. Please choose a smaller file.');
      return;
    }
    setUploading(true);
    try {
      const result = await api.seller.uploadImage(file);
      update('imageUrl', result.url);
      notify('Photo uploaded', 'success');
    } catch (cause) {
      setUploadError(cause instanceof ApiError ? cause.message : 'Could not upload that image');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!shopId) return;
    setError(null);

    const price = Number(form.price);
    const mrp = Number(form.mrp);
    const stock = Number(form.stock);
    const cost = form.cost.trim() === '' ? null : Number(form.cost);
    if (!Number.isFinite(price) || price <= 0) return setError('Enter a selling price greater than zero.');
    if (!Number.isFinite(mrp) || mrp < price) return setError('MRP must be the same as or higher than the selling price.');
    if (!Number.isInteger(stock) || stock < 0) return setError('Stock must be a whole number of zero or more.');
    if (cost !== null && (!Number.isFinite(cost) || cost < 0)) return setError('Cost must be zero or more, or left blank.');

    const values: SellerProductInput = {
      storeId: shopId,
      name: form.name.trim(),
      brand: form.brand.trim(),
      categorySlug: form.categorySlug,
      unit: form.unit.trim(),
      price,
      mrp,
      stock,
      cost,
      description: form.description.trim(),
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      imageUrl: form.imageUrl,
      images: form.imageUrl ? [form.imageUrl] : [],
      active: form.active,
    };

    setSaving(true);
    try {
      if (editing && productId) {
        const { stock: nextStock, ...rest } = values;
        const changes = nextStock === loadedStock.current
          ? rest
          : { ...values, expectedStock: loadedStock.current };
        await api.seller.products.update(productId, changes, shopId);
        notify('Product updated', 'success');
      } else {
        await api.seller.products.create(values);
        notify('Product added to your shop', 'success');
      }
      navigate('/seller/products');
    } catch (cause) {
      setError(cause instanceof ApiError ? cause.message : 'Could not save this product');
    } finally {
      setSaving(false);
    }
  };

  const preview = resolveMediaUrl(form.imageUrl);
  const margin = Number(form.price) > 0 && form.cost.trim() !== ''
    ? ((Number(form.price) - Number(form.cost)) / Number(form.price)) * 100
    : null;

  if (loading) {
    return <div className="flex min-h-[280px] items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin" /> Loading product…</div>;
  }

  if (loadError) {
    return (
      <div className="rounded-2xl border border-coral/20 bg-coral/5 p-8 text-center">
        <AlertTriangle className="mx-auto h-6 w-6 text-coral" />
        <p className="mt-3 text-sm font-semibold text-coral">{loadError}</p>
        <Link to="/seller/products" className="btn-outline btn-sm mt-4"><ArrowLeft className="h-4 w-4" /> Back to products</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link to="/seller/products" className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-forest"><ArrowLeft className="h-3.5 w-3.5" /> Products</Link>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">{editing ? 'Edit product' : 'Add a product'}</h1>
          <p className="mt-1 text-xs text-muted">Customers see the photo, name and price. Cost is always private.</p>
        </div>
        <button type="submit" disabled={saving || uploading} className="btn-primary btn-sm">
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {editing ? 'Save changes' : 'Add product'}
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <h2 className="text-sm font-semibold">Product details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="field-label">Product name</span>
                <input required minLength={2} maxLength={120} className="field" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Alphonso mangoes" />
              </label>
              <label className="block">
                <span className="field-label">Brand or label</span>
                <input required maxLength={80} className="field" value={form.brand} onChange={(event) => update('brand', event.target.value)} placeholder="Green Corner" />
              </label>
              <label className="block">
                <span className="field-label">Category</span>
                <select required className="field" value={form.categorySlug} onChange={(event) => update('categorySlug', event.target.value)}>
                  {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Pack size / unit</span>
                <input required maxLength={40} className="field" value={form.unit} onChange={(event) => update('unit', event.target.value)} placeholder="500 g" />
              </label>
              <label className="block">
                <span className="field-label">Tags <span className="font-normal normal-case tracking-normal text-muted/70">(optional)</span></span>
                <input className="field" value={form.tags} onChange={(event) => update('tags', event.target.value)} placeholder="seasonal, local" />
              </label>
              <label className="block sm:col-span-2">
                <span className="field-label">Description</span>
                <textarea rows={4} maxLength={2000} className="field h-auto py-2.5" value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Tell customers what makes this product good." />
              </label>
            </div>
          </section>

          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Price & stock</h2>
              {margin !== null && (
                <span className={cx('rounded-full px-2.5 py-1 text-[10px] font-bold', margin >= 0 ? 'bg-forest/10 text-forest' : 'bg-coral/10 text-coral')}>
                  {Number.isFinite(margin) ? `${margin.toFixed(0)}% margin` : 'Check cost'}
                </span>
              )}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <label className="block">
                <span className="field-label">Selling price (₹)</span>
                <input required type="number" min="0.01" step="0.01" inputMode="decimal" className="field" value={form.price} onChange={(event) => update('price', event.target.value)} placeholder="120" />
              </label>
              <label className="block">
                <span className="field-label">MRP (₹)</span>
                <input required type="number" min="0" step="0.01" inputMode="decimal" className="field" value={form.mrp} onChange={(event) => update('mrp', event.target.value)} placeholder="140" />
              </label>
              <label className="block">
                <span className="field-label">Stock on hand</span>
                <input required type="number" min="0" step="1" inputMode="numeric" className="field" value={form.stock} onChange={(event) => update('stock', event.target.value)} placeholder="24" />
              </label>
              <label className="block">
                <span className="field-label">Cost per unit (₹)</span>
                <input type="number" min="0" step="0.01" inputMode="decimal" className="field" value={form.cost} onChange={(event) => update('cost', event.target.value)} placeholder="Optional" />
              </label>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-cream/50 px-3 py-2.5 text-[10px] leading-4 text-muted">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
              Cost is used only for your profit reports. If it is blank, estimated profit will show as unavailable instead of guessing.
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <h2 className="text-sm font-semibold">Product photo</h2>
            <div className="mt-3 overflow-hidden rounded-2xl border border-dashed border-line bg-cream/40">
              {preview ? (
                <div className="relative aspect-square">
                  <img src={preview} alt="Product preview" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => update('imageUrl', '')}
                    className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-coral shadow-sm"
                    aria-label="Remove photo"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex aspect-square w-full flex-col items-center justify-center gap-2 text-muted transition hover:bg-cream/70">
                  <ImagePlus className="h-7 w-7 text-forest/50" />
                  <span className="text-xs font-semibold text-ink">Add a photo</span>
                  <span className="text-[10px]">JPEG, PNG or WebP · up to 3 MB</span>
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => void pickImage(event.target.files?.[0])} />
            {preview && (
              <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading} className="btn-outline btn-sm mt-3 w-full">
                {uploading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />} Replace photo
              </button>
            )}
            {uploading && !preview && <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted"><LoaderCircle className="h-3.5 w-3.5 animate-spin" /> Uploading…</p>}
            {uploadError && <p className="mt-2 text-[10px] text-coral">{uploadError}</p>}
            <p className="mt-3 text-[10px] leading-4 text-muted">Photos are stored on the Daily Basket server and served to customers from the storefront.</p>
          </section>

          <section className="rounded-2xl border border-line/80 bg-white p-5">
            <h2 className="text-sm font-semibold">Visibility</h2>
            <button
              type="button"
              onClick={() => update('active', !form.active)}
              className="mt-3 flex w-full items-center justify-between gap-3 rounded-xl border border-line px-3 py-3 text-left"
              aria-pressed={form.active}
            >
              <span>
                <span className="block text-xs font-semibold">{form.active ? 'Live in storefront' : 'Hidden from customers'}</span>
                <span className="mt-0.5 block text-[10px] text-muted">{form.active ? 'Customers can find and buy this product.' : 'Only you can see this product.'}</span>
              </span>
              <span className={cx('relative h-6 w-11 shrink-0 rounded-full transition', form.active ? 'bg-forest' : 'bg-line')}>
                <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition', form.active ? 'left-[22px]' : 'left-0.5')} />
              </span>
            </button>
          </section>

          {form.imageUrl && (
            <p className="flex items-start gap-1.5 px-1 text-[10px] leading-4 text-muted"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" /> Photo attached and will be saved with this product.</p>
          )}
        </div>
      </div>

      {error && <p className="rounded-xl border border-coral/20 bg-coral/5 px-4 py-3 text-xs text-coral">{error}</p>}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line pt-4">
        <button type="button" onClick={() => navigate('/seller/products')} className="btn-ghost btn-sm">Cancel</button>
        {editing && (
          <button type="button" onClick={() => void load()} className="btn-outline btn-sm"><RotateCcw className="h-3.5 w-3.5" /> Reset</button>
        )}
        <button type="submit" disabled={saving || uploading} className="btn-primary btn-sm">
          {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {editing ? 'Save changes' : 'Add product'}
        </button>
      </div>
    </form>
  );
}
