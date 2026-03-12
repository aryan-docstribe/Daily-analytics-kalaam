import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface ActionableCardProps {
  icon: LucideIcon;
  title: ReactNode;
  mobileTitle?: ReactNode;
  count: number;
  subItems?: { label: string; count: number }[];
  subItemsLayout?: 'row' | 'grid-2';
  delay?: number;
}

export function ActionableCard({
  icon: Icon,
  title,
  mobileTitle,
  count,
  subItems,
  subItemsLayout = 'row',
  delay = 0,
}: ActionableCardProps) {
  const hasSubItems = subItems && subItems.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="bg-white/80 backdrop-blur-xl rounded-xl p-4 sm:p-5 h-full border border-gray-200/50 shadow-lg hover:shadow-xl transition-all hover:scale-[1.02] flex flex-col"
    >
      <div className="flex flex-col flex-1 h-full">
        <div className="flex items-start justify-between gap-3 min-h-[40px]">
          {hasSubItems ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2 sm:p-2.5 bg-blue-50 rounded-xl">
                <Icon className="size-4 sm:size-5 text-[#103A6D]" />
              </div>
              <p className="hidden sm:block text-sm sm:text-[15px] font-semibold text-[#103A6D]/90 line-clamp-2 grow">
                {title}
              </p>
            </div>
          ) : (
            <div className="p-2 sm:p-2.5 bg-blue-50 rounded-xl">
              <Icon className="size-5 sm:size-6 text-[#103A6D]" />
            </div>
          )}

          <div className="flex-shrink-0">
            <div className="px-3 py-1 sm:px-4 sm:py-1.5 bg-[#103A6D] text-white text-sm sm:text-base font-bold rounded-full shadow-sm">
              {count}
            </div>
          </div>
        </div>

        {hasSubItems ? (
          <>
            <p className="sm:hidden text-[11px] sm:text-xs font-semibold text-[#103A6D]/90 leading-snug line-clamp-2 mt-2">
              {mobileTitle ?? title}
            </p>
            <div
              className={
                subItemsLayout === 'grid-2'
                  ? 'grid grid-cols-2 gap-1.5 w-full mt-auto pt-3'
                  : 'flex items-center gap-1.5 flex-nowrap w-full overflow-hidden mt-auto pt-3'
              }
            >
              {subItems.map((item) => (
                <span
                  key={item.label}
                  className={
                    subItemsLayout === 'grid-2'
                      ? 'flex items-center justify-between min-w-0 px-2 py-1.5 text-[10px] sm:text-[11px] font-semibold text-[#103A6D]/80 bg-[#103A6D]/5 rounded-lg leading-tight'
                      : 'flex items-center justify-center gap-1.5 flex-1 min-w-0 px-2 py-1.5 text-[10px] sm:text-[11px] font-semibold text-[#103A6D]/80 bg-[#103A6D]/5 rounded-lg leading-tight'
                  }
                >
                  <span className="truncate">{item.label}</span>
                  <span className="text-[#103A6D] font-bold">{item.count}</span>
                </span>
              ))}
            </div>
          </>
        ) : (
          <div className="mt-auto pt-4 sm:pt-6">
            <p className="hidden sm:block text-sm sm:text-base font-semibold text-[#103A6D]/90 leading-tight">
              {title}
            </p>
            <p className="sm:hidden text-[11px] sm:text-xs font-semibold text-[#103A6D]/90 leading-snug">
              {mobileTitle ?? title}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
