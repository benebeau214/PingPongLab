import { Link } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md space-y-2">
            <Link to="/" className="inline-flex items-center gap-1.5 font-display text-lg tracking-tight text-[#0F172A]">
              <FlaskConical className="h-4 w-4 text-[#1E3A5F] shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>
                <span className="font-medium">PingPong</span>
                <span className="font-bold text-[#D94E2A]">Lab</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-slate-600">
              플레이 성향과 장비 상성을 정량 분석해 최적의 블레이드·러버 조합을 제안합니다.
            </p>
            <p className="text-xs text-slate-500">
              ※ 스피드·스핀·컨트롤·안정성·홀드감 수치는 비교 시각화를 위한 1~10 정규화 서비스 자체 비교 지표입니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-slate-600">
            <Link to="/" className="hover:text-[#0F172A] transition-colors whitespace-nowrap">
              홈
            </Link>
            <Link to="/diagnose" className="hover:text-[#0F172A] transition-colors whitespace-nowrap">
              맞춤 진단
            </Link>
            <Link to="/result" className="hover:text-[#0F172A] transition-colors whitespace-nowrap">
              추천 결과
            </Link>
            <Link to="/catalog" className="hover:text-[#0F172A] transition-colors whitespace-nowrap">
              장비 도감
            </Link>
            <Link to="/compare" className="hover:text-[#0F172A] transition-colors whitespace-nowrap">
              비교·저장함
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-500">
          © 2026 PingPongLab. 모든 브랜드 및 제품명은 각 제조사의 자산이며 비교 정보 제공 목적으로 수록되었습니다.
        </div>
      </div>
    </footer>
  );
}
