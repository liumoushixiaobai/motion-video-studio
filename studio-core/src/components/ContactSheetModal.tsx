import React from 'react';
import { ExternalLink, RefreshCw, X } from 'lucide-react';

interface ContactSheetModalProps {
  open: boolean;
  imageUrl: string | null;
  outputPath: string | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onRegenerate: () => void;
}

export function ContactSheetModal({
  open,
  imageUrl,
  outputPath,
  loading,
  error,
  onClose,
  onRegenerate,
}: ContactSheetModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-6">
      <div className="apple-panel w-full max-w-[1120px] max-h-[88vh] rounded-[20px] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-black/[0.08] flex items-center justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-semibold text-[#1D1D1F]">
              全片拼图自检 · Contact Sheet (Start / Mid / End)
            </h2>
            {outputPath && (
              <p className="text-[11px] font-mono text-[#86868B] truncate max-w-[680px]">
                {outputPath}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRegenerate}
              disabled={loading}
              className="h-8 px-3 rounded-full bg-[#E8E8ED] hover:bg-[#DFDFE6] text-[12px] font-medium text-[#1D1D1F] flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>重新截图</span>
            </button>
            {imageUrl && (
              <a
                href={imageUrl}
                target="_blank"
                rel="noreferrer"
                className="h-8 px-3 rounded-full bg-[#0071E3] text-white text-[12px] font-medium flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>原图打开</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#E8E8ED] hover:bg-[#DDDDE4] flex items-center justify-center text-[#1D1D1F] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#F5F5F7] p-6 flex items-center justify-center min-h-[380px]">
          {loading ? (
            <div className="text-center space-y-2">
              <RefreshCw className="w-7 h-7 animate-spin text-[#0071E3] mx-auto" />
              <div className="text-[13px] font-medium text-[#1D1D1F]">
                正在调用 Headless Chrome 逐镜捕获 Start / Mid / End 关键帧…
              </div>
              <div className="text-[11px] text-[#86868B]">
                拼图自动导出至 .studio/contact-sheet.png
              </div>
            </div>
          ) : error ? (
            <div className="max-w-md rounded-2xl bg-white border border-[#FF3B30]/30 p-5 text-center">
              <div className="text-[13px] font-semibold text-[#FF3B30] mb-1">拼图生成失败</div>
              <div className="text-[12px] text-[#6E6E73] break-words">{error}</div>
            </div>
          ) : imageUrl ? (
            <img
              src={imageUrl}
              alt="Contact Sheet"
              className="max-w-full rounded-[14px] shadow-lg border border-black/[0.08]"
            />
          ) : (
            <div className="text-[13px] text-[#86868B]">点击「重新截图」生成全片拼图自检</div>
          )}
        </div>
      </div>
    </div>
  );
}
