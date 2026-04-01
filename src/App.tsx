/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Terminal, 
  Layout, 
  Calendar, 
  Target, 
  Zap, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  Loader2,
  Code2,
  Cpu,
  RefreshCw,
  BookOpen,
  BrainCircuit,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface UserInfo {
  goal: string;
  dailyTime: string;
  weakSubjects: string;
  strongSubjects: string;
  timeLeft: string;
}

export default function App() {
  const [userInfo, setUserInfo] = useState<UserInfo>({
    goal: '',
    dailyTime: '',
    weakSubjects: '',
    strongSubjects: '',
    timeLeft: '',
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [plan, setPlan] = useState<string | null>(null);
  const [step, setStep] = useState<'input' | 'output'>('input');
  const [logs, setLogs] = useState<string[]>([]);
  const logEndRef = useRef<HTMLDivElement>(null);

  const addLog = (msg: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const generatePlan = async () => {
    if (!userInfo.goal || !userInfo.dailyTime) return;

    setIsGenerating(true);
    setStep('output');
    setLogs([]);
    addLog("Đang khởi tạo DevStudy Engine v1.0.0...");
    addLog("Đang phân tích hồ sơ người dùng: " + userInfo.goal);
    addLog("Đang tính toán băng thông: " + userInfo.dailyTime + " mỗi ngày");
    addLog("Đang quét nợ kỹ thuật (môn yếu): " + userInfo.weakSubjects);
    
    try {
      addLog("Đang truy vấn Kiến trúc sư trưởng (Gemini AI)...");
      const prompt = `
        Bạn là một lập trình viên web senior 10 năm kinh nghiệm.
        Hãy thiết kế kế hoạch ôn tập cấp 3 cho tôi theo phong cách tư duy của lập trình viên (DevOps, Agile, Clean Code).

        Thông tin người dùng:
        - Mục tiêu: ${userInfo.goal}
        - Thời gian mỗi ngày: ${userInfo.dailyTime}
        - Môn yếu: ${userInfo.weakSubjects}
        - Môn mạnh: ${userInfo.strongSubjects}
        - Thời gian còn lại: ${userInfo.timeLeft}

        Yêu cầu trình bày theo format Markdown chuyên nghiệp:
        1. ## 🚀 Roadmap (Giai đoạn & Milestones) - Chia theo Sprint (ví dụ: Sprint 1: Refactoring Kiến thức nền).
        2. ## 📅 Daily Schedule (Thời khóa biểu chi tiết) - Sử dụng thuật ngữ dev (Deep Work = Coding time, Review = Pull Request).
        3. ## 🛠️ Debugging Strategy (Chiến lược cho môn yếu) - Cách fix "bug" kiến thức.
        4. ## 📊 Progress Tracking (Hệ thống theo dõi) - Task, Sprint, Retrospective.
        5. ## 🔋 Health Check & Burnout Prevention - Cách duy trì uptime 99.9%.

        Hãy viết thật thực chiến, sử dụng các ví dụ cụ thể, không lý thuyết suông.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });

      addLog("Đã nhận được kế hoạch. Đang biên dịch tài nguyên...");
      setPlan(response.text || "Không thể tạo kế hoạch.");
      addLog("Triển khai thành công.");
    } catch (error) {
      addLog("LỖI: Kết nối quá hạn hoặc API thất bại.");
      console.error(error);
    } finally {
      setIsGenerating(false);
    }
  };

  const reset = () => {
    setStep('input');
    setPlan(null);
    setLogs([]);
  };

  return (
    <div className="min-h-screen bg-paper text-ink font-sans selection:bg-accent/20">
      {/* Header */}
      <header className="border-b border-ink/5 bg-white/80 backdrop-blur-md px-4 md:px-8 py-4 md:py-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="bg-accent p-2 rounded-full">
            <Cpu className="w-4 h-4 md:w-5 md:h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg md:text-2xl font-serif font-medium text-ink leading-tight tracking-tight">DevStudy Planner</h1>
            <p className="micro-label mt-1">Kiến trúc sư trưởng v1.1.0</p>
          </div>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden sm:flex items-center gap-2 text-[10px] uppercase tracking-widest text-muted font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse"></span>
            System Online
          </div>
          <button 
            onClick={reset}
            className="p-2.5 hover:bg-ink/5 rounded-full transition-all active:scale-90 text-muted hover:text-ink"
            title="Reset"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-6 md:p-16">
        <AnimatePresence mode="wait">
          {step === 'input' ? (
            <motion.div 
              key="input"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Left Column: Form */}
              <div className="lg:col-span-7 space-y-12">
                <section className="px-1">
                  <h2 className="text-2xl md:text-4xl font-serif font-light text-ink mb-3 flex items-center gap-3">
                    <Terminal className="w-6 h-6 text-accent opacity-60" />
                    Khởi tạo Sprint
                  </h2>
                  <p className="text-sm md:text-lg text-muted font-light leading-relaxed">Cấu hình các tham số học tập để kiến tạo lộ trình tối ưu cho sự nghiệp của bạn.</p>
                </section>

                <div className="space-y-8 elegant-card p-6 md:p-10">
                  <div className="space-y-3">
                    <label className="micro-label flex items-center gap-2">
                      <Target className="w-3 h-3" /> Mục tiêu / Đích đến
                    </label>
                    <input 
                      type="text"
                      placeholder="VD: Thi đại học khối A1 / GPA 9.0"
                      className="w-full bg-paper border-b border-ink/10 py-3 focus:outline-none focus:border-accent transition-all text-base md:text-xl font-light placeholder:text-muted/40"
                      value={userInfo.goal}
                      onChange={e => setUserInfo({...userInfo, goal: e.target.value})}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="micro-label flex items-center gap-2">
                        <Zap className="w-3 h-3" /> Băng thông mỗi ngày
                      </label>
                      <input 
                        type="text"
                        placeholder="VD: 3 tiếng"
                        className="w-full bg-paper border-b border-ink/10 py-3 focus:outline-none focus:border-accent transition-all text-base md:text-lg font-light placeholder:text-muted/40"
                        value={userInfo.dailyTime}
                        onChange={e => setUserInfo({...userInfo, dailyTime: e.target.value})}
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="micro-label flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Hạn chót dự án
                      </label>
                      <input 
                        type="text"
                        placeholder="VD: 3 tháng"
                        className="w-full bg-paper border-b border-ink/10 py-3 focus:outline-none focus:border-accent transition-all text-base md:text-lg font-light placeholder:text-muted/40"
                        value={userInfo.timeLeft}
                        onChange={e => setUserInfo({...userInfo, timeLeft: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="micro-label flex items-center gap-2">
                      <AlertCircle className="w-3 h-3 text-accent" /> Nợ kỹ thuật (Môn yếu)
                    </label>
                    <textarea 
                      placeholder="Liệt kê các môn cần được 'refactor'..."
                      className="w-full bg-paper border border-ink/5 rounded-xl p-4 focus:outline-none focus:border-accent transition-all min-h-[120px] text-base font-light placeholder:text-muted/40"
                      value={userInfo.weakSubjects}
                      onChange={e => setUserInfo({...userInfo, weakSubjects: e.target.value})}
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="micro-label flex items-center gap-2">
                      <CheckCircle2 className="w-3 h-3 text-accent" /> Tài sản cốt lõi (Môn mạnh)
                    </label>
                    <textarea 
                      placeholder="Liệt kê các môn bạn đã làm chủ..."
                      className="w-full bg-paper border border-ink/5 rounded-xl p-4 focus:outline-none focus:border-accent transition-all min-h-[120px] text-base font-light placeholder:text-muted/40"
                      value={userInfo.strongSubjects}
                      onChange={e => setUserInfo({...userInfo, strongSubjects: e.target.value})}
                    />
                  </div>

                  <button 
                    onClick={generatePlan}
                    disabled={!userInfo.goal || !userInfo.dailyTime}
                    className="w-full bg-accent hover:bg-accent/90 disabled:opacity-30 text-white font-medium py-5 rounded-full flex items-center justify-center gap-3 transition-all shadow-xl shadow-accent/20 active:scale-[0.98] mt-4"
                  >
                    <Code2 className="w-5 h-5" />
                    Xây dựng lộ trình học tập
                  </button>
                </div>
              </div>

              {/* Right Column: Info/Tips */}
              <div className="lg:col-span-5 space-y-8">
                <div className="elegant-card p-8">
                  <h3 className="text-ink font-serif text-xl mb-6 flex items-center gap-3">
                    <BrainCircuit className="w-5 h-5 text-accent" />
                    Triết lý Dev
                  </h3>
                  <ul className="space-y-6 text-sm text-muted font-light leading-relaxed">
                    <li className="flex gap-4">
                      <div className="mt-1 text-accent"><ChevronRight className="w-4 h-4" /></div>
                      <span><strong className="font-medium text-ink">Agile Learning:</strong> Đừng học dồn. Chia nhỏ thành các Sprint 1 tuần để duy trì nhịp độ ổn định.</span>
                    </li>
                    <li className="flex gap-4">
                      <div className="mt-1 text-accent"><ChevronRight className="w-4 h-4" /></div>
                      <span><strong className="font-medium text-ink">Test-Driven:</strong> Làm đề trước khi học lý thuyết để xác định chính xác các "bug" kiến thức.</span>
                    </li>
                    <li className="flex gap-4">
                      <div className="mt-1 text-accent"><ChevronRight className="w-4 h-4" /></div>
                      <span><strong className="font-medium text-ink">Documentation:</strong> Ghi chép lại các lỗi sai thường gặp như một kho lưu trữ Wiki cá nhân.</span>
                    </li>
                  </ul>
                </div>

                <div className="elegant-card p-8 overflow-hidden relative bg-accent/5 border-none">
                  <div className="absolute -bottom-4 -right-4 p-4 opacity-5">
                    <Code2 className="w-32 h-32" />
                  </div>
                  <h3 className="text-ink font-serif text-lg mb-4">Trạng thái hệ thống</h3>
                  <div className="font-mono text-[10px] space-y-2 tracking-wider">
                    <p className="text-accent font-semibold">STATUS: OPERATIONAL</p>
                    <p className="text-muted">WAITING: USER_CONFIG_INPUT</p>
                    <p className="text-muted">UPTIME: 99.99%</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="output"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-8"
            >
              {/* Terminal Logs */}
              <div className="bg-ink border border-ink/10 rounded-2xl overflow-hidden shadow-2xl">
                <div className="bg-white/5 px-6 py-3 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-accent/40"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-accent/20"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-accent/10"></div>
                    <span className="ml-3 text-[10px] font-mono uppercase tracking-widest text-muted/60">System Deployment</span>
                  </div>
                  {isGenerating && <Loader2 className="w-3 h-3 animate-spin text-accent" />}
                </div>
                <div className="p-6 font-mono text-[11px] h-48 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-white/10 selection:bg-accent/40">
                  {logs.map((log, i) => (
                    <p key={i} className={cn(
                      log.includes("LỖI") ? "text-red-400" : 
                      log.includes("khởi tạo") ? "text-accent" : "text-muted/80"
                    )}>
                      {log}
                    </p>
                  ))}
                  <div ref={logEndRef} />
                </div>
              </div>

              {/* Main Content */}
              {!isGenerating && plan && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-12"
                >
                  {/* Left Sidebar: Nav */}
                  <div className="lg:col-span-3 space-y-6">
                    <div className="elegant-card p-6 lg:sticky lg:top-32 overflow-x-auto">
                      <h4 className="micro-label mb-6 px-2 whitespace-nowrap">Project Structure</h4>
                      <nav className="flex lg:flex-col gap-3 lg:gap-2">
                        <button className="whitespace-nowrap px-4 py-2.5 rounded-full bg-accent text-white text-xs font-medium flex items-center gap-3 shadow-lg shadow-accent/20">
                          <Layout className="w-3.5 h-3.5" /> README.md
                        </button>
                        <button className="whitespace-nowrap px-4 py-2.5 rounded-full hover:bg-ink/5 text-muted text-xs font-medium flex items-center gap-3 transition-all">
                          <Calendar className="w-3.5 h-3.5" /> schedule.json
                        </button>
                        <button className="whitespace-nowrap px-4 py-2.5 rounded-full hover:bg-ink/5 text-muted text-xs font-medium flex items-center gap-3 transition-all">
                          <Settings className="w-3.5 h-3.5" /> config.yaml
                        </button>
                      </nav>
                    </div>
                  </div>

                  {/* Main Plan Display */}
                  <div className="lg:col-span-9">
                    <div className="elegant-card p-8 md:p-16 shadow-2xl prose prose-slate max-w-none prose-headings:font-serif prose-headings:font-light prose-headings:text-ink prose-strong:text-accent prose-strong:font-medium prose-code:text-accent prose-code:bg-accent/5 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-pre:bg-ink prose-pre:text-white/90 text-base md:text-lg font-light leading-relaxed">
                      <Markdown>{plan}</Markdown>
                    </div>
                    
                    <div className="mt-12 flex justify-center">
                      <button 
                        onClick={() => window.print()}
                        className="flex items-center gap-3 px-8 py-4 bg-ink text-white rounded-full hover:bg-ink/90 transition-all font-medium shadow-xl active:scale-95"
                      >
                        <BookOpen className="w-4 h-4" />
                        Xuất bản lộ trình (PDF)
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-32 border-t border-ink/5 py-16 px-6 text-center">
        <p className="text-sm text-muted font-light">
          Được kiến tạo với sự tinh tế bởi <span className="text-accent font-medium">Kiến trúc sư Dev Senior</span>
        </p>
        <div className="mt-6 flex justify-center gap-8 text-[10px] uppercase tracking-[0.2em] text-muted/40 font-semibold">
          <span>v1.1.0-stable</span>
          <span>•</span>
          <span>Powered by Gemini AI</span>
          <span>•</span>
          <span>MIT License</span>
        </div>
      </footer>
    </div>
  );
}
