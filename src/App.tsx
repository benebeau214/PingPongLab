import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { Toast } from './components/Toast';
import { PingPongLabProvider } from './context/PingPongLabContext';

const CatalogPage = lazy(() => import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })));
const ComparePage = lazy(() => import('./pages/ComparePage').then((module) => ({ default: module.ComparePage })));
const DiagnosePage = lazy(() => import('./pages/DiagnosePage').then((module) => ({ default: module.DiagnosePage })));
const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const ResultPage = lazy(() => import('./pages/ResultPage').then((module) => ({ default: module.ResultPage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <PingPongLabProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
          <Navbar />
          <main className="flex-1">
            <Suspense
              fallback={
                <div role="status" className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500 sm:px-6 lg:px-8">
                  페이지를 불러오는 중입니다.
                </div>
              }
            >
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/diagnose" element={<DiagnosePage />} />
                <Route path="/result" element={<ResultPage />} />
                <Route path="/catalog" element={<CatalogPage />} />
                <Route path="/compare" element={<ComparePage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <Toast />
        </div>
      </BrowserRouter>
    </PingPongLabProvider>
  );
}
