import React, { useMemo, useState } from 'react';
import { Plus, Search, Sparkles, X } from 'lucide-react';
import { SCENE_CATALOG } from '@kit/registry';

interface CustomSceneItem {
  key: string;
  name: string;
  relPath: string;
}

interface AddSceneModalProps {
  open: boolean;
  customScenes: CustomSceneItem[];
  onClose: () => void;
  onAddScene: (entry: {
    type: string;
    title: string;
    themeRole?: 'primary' | 'accent' | 'secondary';
    l0Backdrop?: string;
    beats?: number;
    defaultProps?: Record<string, unknown>;
  }) => void;
}

const CATEGORIES = [
  { id: 'all', label: '全部积木' },
  { id: 'hook', label: '开场钩子' },
  { id: 'card', label: '卡片拆解' },
  { id: 'data', label: '数据图表' },
  { id: 'mockup', label: '模拟界面' },
  { id: 'fx', label: '情绪收尾' },
  { id: 'custom', label: '自定义高潮镜' },
];

export function AddSceneModal({
  open,
  customScenes,
  onClose,
  onAddScene,
}: AddSceneModalProps) {
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCENE_CATALOG.filter((item: any) => {
      if (category !== 'all' && category !== 'custom' && item.category !== category) return false;
      if (category === 'custom') return false;
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.type || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q) ||
        String(item.sourceLib || '').toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-sm p-6">
      <div className="apple-panel w-full max-w-[820px] max-h-[82vh] rounded-[20px] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/[0.08] flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1D1D1F]">添加分镜积木</h2>
            <p className="text-[12px] text-[#6E6E73]">
              从 30 个零闪帧 60fps Video UI Kit 或本项目自定义场景中插入分镜
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#E8E8ED] hover:bg-[#DDDDE4] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter & Search */}
        <div className="px-5 py-3 bg-[#F5F5F7]/70 border-b border-black/[0.06] flex flex-wrap items-center gap-2 justify-between">
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-3 py-1 rounded-full text-[12px] font-medium transition cursor-pointer ${
                  category === c.id
                    ? 'bg-[#FFFFFF] text-[#0071E3] shadow-sm border border-black/[0.08]'
                    : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索积木名称或来源..."
              className="pl-8 pr-3 py-1.5 w-52 rounded-full bg-white border border-black/[0.08] text-[12px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3]"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 bg-[#F5F5F7]/40">
          {(category === 'all' || category === 'custom') &&
            customScenes.map((cs) => (
              <button
                key={cs.key}
                type="button"
                onClick={() => {
                  onAddScene({
                    type: cs.key,
                    title: cs.name,
                    themeRole: 'primary',
                    beats: 8,
                    defaultProps: {},
                  });
                  onClose();
                }}
                className="text-left p-3.5 rounded-[14px] bg-white border border-[#0071E3]/25 hover:border-[#0071E3] hover:shadow-md transition flex flex-col justify-between gap-2 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] text-[10px] font-semibold">
                      <Sparkles className="w-3 h-3" /> 自定义 Hero
                    </span>
                    <Plus className="w-4 h-4 text-[#0071E3]" />
                  </div>
                  <div className="text-[13px] font-semibold text-[#1D1D1F]">{cs.name}</div>
                  <div className="text-[11px] font-mono text-[#86868B] mt-0.5 truncate">{cs.relPath}</div>
                </div>
              </button>
            ))}

          {filtered.map((item: any) => (
            <button
              key={item.type}
              type="button"
              onClick={() => {
                onAddScene({
                  type: item.type,
                  title: item.name,
                  themeRole: item.defaultThemeRole || 'primary',
                  l0Backdrop: item.defaultBackdrop,
                  beats: item.defaultBeats || 4,
                  defaultProps: item.defaultProps ? JSON.parse(JSON.stringify(item.defaultProps)) : {},
                });
                onClose();
              }}
              className="text-left p-3.5 rounded-[14px] bg-white border border-black/[0.08] hover:border-[#0071E3] hover:shadow-md transition flex flex-col justify-between gap-2 cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[#6E6E73] text-[10px] font-medium truncate max-w-[160px]">
                    {item.sourceLib || item.category}
                  </span>
                  <Plus className="w-3.5 h-3.5 text-[#0071E3] shrink-0" />
                </div>
                <div className="text-[13px] font-semibold text-[#1D1D1F]">{item.name}</div>
                <div className="text-[11px] text-[#6E6E73] line-clamp-2 mt-1 leading-relaxed">
                  {item.description}
                </div>
              </div>
              <div className="text-[10px] font-mono text-[#86868B] truncate">{item.type}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
