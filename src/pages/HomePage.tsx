import { ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { SafeImage } from '../components/SafeImage';
import { usePingPongLab } from '../context/PingPongLabContext';
import {
  PRESET_IMAGE_CATALOG,
  PRESET_IMAGE_HERO,
  STYLE_PRESETS,
} from '../lib/presets';
import { BLADES, RUBBERS } from '../lib/recommender';

export function HomePage() {
  const navigate = useNavigate();
  const { runDiagnosis } = usePingPongLab();

  const handlePresetClick = (presetId: string) => {
    const preset = STYLE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    runDiagnosis(preset.input, `${preset.title} 프리셋`);
    navigate('/result');
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-sm font-medium text-[#D94E2A]">
                규칙 기반 탁구 용품 매칭 서비스
              </p>
              <h1
                className="mt-3 font-display font-bold tracking-tight text-[#0F172A] leading-[1.15]"
                style={{ fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)', textWrap: 'balance' }}
              >
                내 플레이 스타일에 맞는 라켓 조합을 찾습니다
              </h1>
              <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-slate-600 break-keep [text-wrap:pretty]">
                플레이 성향과 장비 상성을 정량 분석해 최적의 블레이드·러버 조합을 제안합니다.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/diagnose"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#1E3A5F] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#162C49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
                >
                  맞춤 진단 시작하기
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog"
                  className="inline-flex items-center justify-center px-2 py-2 text-sm font-medium text-slate-700 underline decoration-slate-300 underline-offset-4 whitespace-nowrap transition-colors hover:text-[#0F172A] hover:decoration-[#0F172A]"
                >
                  장비 도감 둘러보기
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-[16/9] lg:aspect-auto lg:min-h-[380px]">
                <SafeImage
                  src={PRESET_IMAGE_HERO}
                  alt="테이블 위의 맞춤형 탁구 라켓과 폴리 볼"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* 4-column data strip */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-t border-slate-100 pt-8 sm:grid-cols-4">
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
                {BLADES.length}종
              </div>
              <div className="mt-1 text-xs text-slate-500">
                수록 블레이드 · 5대 구조
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
                {RUBBERS.length}종
              </div>
              <div className="mt-1 text-xs text-slate-500">
                하이텐션·점착·미점착·핌플·안티
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
                3가지
              </div>
              <div className="mt-1 text-xs text-slate-500">
                셰이크·일펜·중펜 그립 지원
              </div>
            </div>
            <div>
              <div className="font-display text-2xl font-bold text-[#0F172A] tabular-nums">
                최대 3개
              </div>
              <div className="mt-1 text-xs text-slate-500">
                조합 나란히 스펙 비교
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Preset Cards Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
              대표 성향별 원클릭 추천
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              질문지에 답하기 전, 대표적인 플레이 성향 프리셋을 눌러 추천 결과를 바로 확인해 보세요.
            </p>
          </div>
          <Link
            to="/diagnose"
            className="inline-flex items-center gap-1 self-start text-sm font-medium text-[#1E3A5F] hover:text-[#162C49] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A5F]"
          >
            직접 4단계 진단하기
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {STYLE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => handlePresetClick(preset.id)}
              className="group flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F] cursor-pointer"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <SafeImage
                  src={preset.imageUrl}
                  alt={`${preset.title} 장비 구성`}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <div className="text-xs font-medium text-slate-500">
                  {preset.subtitle}
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold text-[#0F172A]">
                  {preset.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {preset.description}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-[#1E3A5F]">
                  <span>{preset.statsFocus}</span>
                  <span className="inline-flex items-center gap-1 transition-transform duration-150 group-hover:translate-x-0.5">
                    조합 보기
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Catalog Editorial Strip */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 lg:col-span-7 aspect-[16/9]">
              <SafeImage
                src={PRESET_IMAGE_CATALOG}
                alt="원목 거치대에 나란히 놓인 순수 합판, 이너 카본, 아우터 카본 블레이드 3종"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
                브랜드별 구조와 수치를 한눈에
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                Butterfly, Nittaku, Stiga, Victas, Tibhar, andro, Yasaka, Xiom, DHS 등 9개 주요 브랜드의 대표 블레이드와 러버를 구조·타입별로 다중 필터링하고, 자체 정규화 지표(1~10)로 비교할 수 있습니다.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-2.5 gap-y-1.5 text-xs text-slate-500">
                <span>단판 히노키</span>
                <span aria-hidden="true">·</span>
                <span>5겹/7겹 순수 합판</span>
                <span aria-hidden="true">·</span>
                <span>이너/아우터 카본</span>
                <span aria-hidden="true">·</span>
                <span>하이텐션·점착·미점착·핌플·안티</span>
              </div>
              <div className="mt-7">
                <Link
                  to="/catalog"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A5F]"
                >
                  장비 도감 열기
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
