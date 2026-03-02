import { useRef, useState } from 'react';

const MAX = 5;
const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE = 2 * 1024 * 1024;

export default function ImageUploader({ value = [], onChange, existingImages = [], onDeleteExisting }) {
  const inputRef = useRef();
  const [error, setError] = useState('');

  const totalCount = existingImages.length + value.length;

  const handleFiles = (fileList) => {
    setError('');
    const files = Array.from(fileList);

    // Validate
    for (const f of files) {
      if (!ALLOWED.includes(f.type)) {
        setError('Only JPG, PNG, WebP allowed.');
        return;
      }
      if (f.size > MAX_SIZE) {
        setError(`"${f.name}" exceeds 2MB limit.`);
        return;
      }
    }

    if (totalCount + files.length > MAX) {
      setError(`Max ${MAX} images total. You can add ${MAX - totalCount} more.`);
      return;
    }

    const withPreview = files.map((f) => ({
      file: f,
      preview: URL.createObjectURL(f),
    }));

    onChange([...value, ...withPreview]);
  };

  const removeNew = (idx) => {
    const next = value.filter((_, i) => i !== idx);
    onChange(next);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Existing images */}
      {existingImages.length > 0 && (
        <div>
          <p className="label">Existing Images</p>
          <div className="flex flex-wrap gap-2">
            {existingImages.map((img) => (
              <div key={img.id} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-white/10">
                <img src={img.image_url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => onDeleteExisting(img.id)}
                  className="absolute inset-0 bg-red-600/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New previews */}
      {value.length > 0 && (
        <div>
          <p className="label">New Images</p>
          <div className="flex flex-wrap gap-2">
            {value.map((item, idx) => (
              <div key={idx} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-brand-500/40">
                <img src={item.preview} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeNew(idx)}
                  className="absolute inset-0 bg-red-600/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Drop zone */}
      {totalCount < MAX && (
        <div
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-white/10 hover:border-brand-500/50 rounded-2xl p-8 flex flex-col items-center gap-3 cursor-pointer transition-colors group"
        >
          <div className="w-12 h-12 rounded-full bg-white/[0.06] group-hover:bg-brand-500/10 flex items-center justify-center transition-colors">
            <UploadIcon />
          </div>
          <div className="text-center">
            <p className="font-display text-sm text-slate-300">
              Drop images here or <span className="text-brand-400">browse</span>
            </p>
            <p className="text-xs text-slate-500 font-body mt-1">
              JPG, PNG, WebP · Max 2MB each · {MAX - totalCount} slot{MAX - totalCount !== 1 ? 's' : ''} left
            </p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>
      )}

      {error && (
        <p className="text-xs text-red-400 font-body bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2 animate-fade-in">
          ⚠️ {error}
        </p>
      )}

      <p className="text-xs text-slate-500 font-mono">
        {totalCount} / {MAX} images
      </p>
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width={22} height={22} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="text-brand-400">
      <polyline points="16 16 12 12 8 16"/><line x1="12" y1="12" x2="12" y2="21"/>
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"/>
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  );
}
