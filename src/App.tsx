import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Flame, Gift, Moon, Sun, Trophy, User } from "lucide-react";

const fmtDate = (d = new Date()) => d.toISOString().slice(0, 10);
const todayKey = fmtDate();
const LS_KEY = "crew_checkin_state_v5";

// --- Day & App State ---
const defaultDay = {
  costume: false,
  equipment: false,
  meeting: false,
  review: false,
  rules: false,
  seconds: 0,
  hzyLearn: false,
};

const defaultState = {
  user: { name: "Me" },
  dark: false,
  points: 0,
  streak: 0,
  lastCheckIn: null as string | null,
  tasksByDate: {} as Record<string, typeof defaultDay>,
  weekly: {} as Record<string, { hzyCount: number; bonusAwarded: boolean }>,
};

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch {
    return defaultState;
  }
}

function saveState(s: any) {
  localStorage.setItem(LS_KEY, JSON.stringify(s));
}

// --- Timer Hook (UI display timer; state persists separately) ---
function useSecondTimer(active: boolean) {
  const [seconds, setSeconds] = useState(0);
  const ref = useRef<any>(null);
  useEffect(() => {
    if (active) ref.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => ref.current && clearInterval(ref.current);
  }, [active]);
  return [seconds, setSeconds] as const;
}

// ISO 周一为起始的周键
function getWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = d.getUTCDay() || 7; // Sun->7
  if (day !== 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  return d.toISOString().slice(0, 10); // 当周周一日期
}

export default function ShadowOceanCrewStudy() {
  const [state, setState] = useState(defaultState);
  const [learning, setLearning] = useState(false);
  const [nameInput, setNameInput] = useState("");

  // boot & persist
  useEffect(() => setState((s: any) => ({ ...s, ...loadState() })), []);
  useEffect(() => {
    saveState(state);
    document.documentElement.classList.toggle("dark", (state as any).dark);
    // Ensure mobile viewport meta exists
    let meta = document.querySelector('meta[name="viewport"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      meta.content = 'width=device-width, initial-scale=1, viewport-fit=cover';
      document.head.appendChild(meta);
    }
  }, [state]);

  const tasks = (state as any).tasksByDate[todayKey] || { ...defaultDay };
  const dailyDoneCount = ["costume", "equipment", "meeting", "review"].filter((k) => (tasks as any)[k]).length;
  const dailyTargetSeconds = 12 * 60 * 60; // 12h
  const progress = Math.min(100, Math.round(((dailyDoneCount + (tasks.seconds / dailyTargetSeconds)) / 5) * 100));

  // Persist focus seconds to today while learning
  useEffect(() => {
    if (!learning) return;
    const id = setInterval(() => {
      setState((s: any) => {
        const day = s.tasksByDate[todayKey] || { ...defaultDay };
        const next = { ...day, seconds: (day.seconds || 0) + 5 };
        return { ...s, tasksByDate: { ...s.tasksByDate, [todayKey]: next } };
      });
    }, 5000);
    return () => clearInterval(id);
  }, [learning]);

  const toggleTask = (key: keyof typeof defaultDay) => {
    const already = (tasks as any)[key];
    const newTasks = { ...tasks, [key]: !already };
    const pointsGain = already ? -20 : 20;
    setState((s: any) => ({
      ...s,
      points: Math.max(0, s.points + pointsGain),
      tasksByDate: { ...s.tasksByDate, [todayKey]: newTasks },
    }));
  };

  const doCheckIn = () => {
    const newPoints = (state as any).points + 10;
    const newStreak = (state as any).lastCheckIn === todayKey ? (state as any).streak : (state as any).streak + 1;
    setState((s: any) => ({ ...s, points: newPoints, streak: newStreak, lastCheckIn: todayKey }));
  };

  const acknowledgeRules = () => {
    if ((tasks as any).rules) return;
    const newTasks = { ...tasks, rules: true };
    setState((s: any) => ({
      ...s,
      points: s.points + 30,
      tasksByDate: { ...s.tasksByDate, [todayKey]: newTasks },
    }));
  };

  // 标记“何梓源导演的电影学习” + 周挑战统计（3 次送 +50 分）
  const markHzyLearn = () => {
    if ((tasks as any).hzyLearn) return; // 当天仅记录一次
    const newTasks = { ...tasks, hzyLearn: true };

    const wk = getWeekKey();
    const wkState = ((state as any).weekly[wk]) || { hzyCount: 0, bonusAwarded: false };
    const newCount = wkState.hzyCount + 1;
    const reached = newCount >= 3 && !wkState.bonusAwarded;

    setState((s: any) => ({
      ...s,
      points: s.points + 15 + (reached ? 50 : 0),
      tasksByDate: { ...s.tasksByDate, [todayKey]: newTasks },
      weekly: {
        ...s.weekly,
        [wk]: { hzyCount: newCount, bonusAwarded: wkState.bonusAwarded || reached },
      },
    }));
  };

  const minutesToday = Math.floor(((tasks as any).seconds || 0) / 60);
  const learningPct = Math.min(100, Math.round((((tasks as any).seconds || 0) / dailyTargetSeconds) * 100));

  const monthMatrix = (date = new Date()) => {
    const y = date.getFullYear();
    const m = date.getMonth();
    const first = new Date(y, m, 1);
    const start = (first.getDay() + 6) % 7;
    const days = new Date(y, m + 1, 0).getDate();
    const cells: (Date | null)[] = [];
    for (let i = 0; i < start; i++) cells.push(null);
    for (let d = 1; d <= days; d++) cells.push(new Date(y, m, d));
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  };

  const setName = () => {
    if (!nameInput.trim()) return;
    setState((s: any) => ({ ...s, user: { name: nameInput.trim() } }));
    setNameInput("");
  };

  // ---- Leaderboard (with sample crew) ----
  const leaderboard = useMemo(() => {
    const me = { name: (state as any).user.name || "Me", points: (state as any).points, streak: (state as any).streak, me: true } as any;
    const mock = [
      { name: "Maya", points: 640, streak: 9 },
      { name: "Dylan", points: 580, streak: 7 },
      { name: "Jocelyn", points: 520, streak: 6 },
      { name: "Aurora", points: 480, streak: 5 },
    ];
    return [me, ...mock].sort((a: any, b: any) => b.points - a.points).slice(0, 6);
  }, [(state as any).user.name, (state as any).points, (state as any).streak]);

  const hzyWeek = ((state as any).weekly[getWeekKey()]) || { hzyCount: 0, bonusAwarded: false };
  const hzyProgressText = `${hzyWeek.hzyCount}/3 次` + (hzyWeek.bonusAwarded ? " · 本周加成 +50 已领取" : "");

  // --- Lightweight runtime tests (dev only) ---
  if (typeof window !== "undefined" && (window as any).__SO_CREW_STUDY_TESTED__ !== true) {
    (window as any).__SO_CREW_STUDY_TESTED__ = true;
    // Test getWeekKey stability (always Monday)
    const wk = getWeekKey(new Date());
    console.assert(new Date(wk).getUTCDay() === 1, "getWeekKey should return Monday (UTC)");
    // Test weekly bonus logic (pure simulation)
    const simulate = (cnt: number, awarded: boolean) => {
      const newCount = cnt + 1;
      const reached = newCount >= 3 && !awarded;
      const bonus = 15 + (reached ? 50 : 0);
      return { newCount, reached, bonus };
    };
    let s1 = simulate(0, false); console.assert(s1.bonus === 15 && !s1.reached, "1st learn = +15 only");
    let s2 = simulate(2, false); console.assert(s2.bonus === 65 && s2.reached, "3rd learn = +15+50");
    let s3 = simulate(3, true);  console.assert(s3.bonus === 15 && !s3.reached, "after awarded, further = +15 only");

    // Test month matrix shape (multiple of 7)
    const mm = (function(){
      const y = new Date().getFullYear();
      const m = new Date().getMonth();
      const first = new Date(y, m, 1);
      const start = (first.getDay() + 6) % 7;
      const days = new Date(y, m + 1, 0).getDate();
      const cells: (Date | null)[] = [];
      for (let i = 0; i < start; i++) cells.push(null);
      for (let d = 1; d <= days; d++) cells.push(new Date(y, m, d));
      while (cells.length % 7 !== 0) cells.push(null);
      return cells;
    })();
    console.assert(mm.length % 7 === 0, "monthMatrix length should be multiple of 7");
  }

  const minutesTodayLabel = `今日累计：${minutesToday} 分钟`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-950 text-gray-900 dark:text-gray-100">
      {/* Top Bar */}
      <div className="sticky top-0 z-30 backdrop-blur bg-white/70 dark:bg-gray-900/70 border-b">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-6 w-6" />
            <span className="font-semibold text-lg">Shadow Ocean · Crew Study</span>
            <Badge variant="secondary">Beta</Badge>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline">Streak {(state as any).streak} days</Badge>
            <Badge variant="default">{(state as any).points} pts</Badge>
            <Switch checked={(state as any).dark} onCheckedChange={(v) => setState((s: any) => ({ ...s, dark: v }))} />
            {(state as any).dark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </div>
        </div>
      </div>

      {/* Two Tabs only: Dashboard + Rules */}
      <Tabs defaultValue="dashboard" className="mx-auto max-w-7xl px-4 py-6">
        <TabsList className="w-full flex gap-2 overflow-x-auto no-scrollbar px-1">
          <TabsTrigger value="dashboard" className="shrink-0">首页仪表盘</TabsTrigger>
          <TabsTrigger value="rules" className="shrink-0">规章制度</TabsTrigger>
        </TabsList>

        {/* DASHBOARD */}
        <TabsContent value="dashboard" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Tasks + Focus Timer */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <CardTitle>今日任务</CardTitle>
                  <div className="text-xs text-muted-foreground">{todayKey}</div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { key: "costume", label: "服化道检查" },
                      { key: "equipment", label: "设备点检" },
                      { key: "meeting", label: "制作会议" },
                      { key: "review", label: "片场复盘" },
                    ].map((t) => (
                      <Button key={t.key} className="h-12 text-base" variant={(tasks as any)[t.key] ? "secondary" : "outline"} onClick={() => toggleTask(t.key as any)}>
                        {(tasks as any)[t.key] ? "✅ 已完成：" : "⬜ 未完成："} {t.label}
                      </Button>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <Button onClick={doCheckIn} className="h-12 text-base"><CheckCircle2 className="h-5 w-5 mr-2"/> 打卡 +10分</Button>
                    <div className="text-sm text-muted-foreground">综合完成度</div>
                    <div className="flex-1"><Progress value={progress} /></div>
                    <div className="text-sm font-medium">{progress}%</div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>我在片场认真工作</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-xs sm:text-sm text-muted-foreground mb-1">{minutesTodayLabel}</div>
                  <Progress value={learningPct} />
                  <div className="mt-1 text-xs text-muted-foreground">目标 12 小时</div>
                  <div className="mt-3 flex gap-3">
                    {!learning ? (
                      <Button onClick={() => setLearning(true)} className="h-12 text-base">开始专注</Button>
                    ) : (
                      <Button variant="destructive" onClick={() => setLearning(false)} className="h-12 text-base">结束专注</Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 新增：何梓源导演的电影学习 */}
              <Card>
                <CardHeader>
                  <CardTitle>何梓源导演的电影学习</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <div className="space-y-1">
                    <p className="text-muted-foreground">参考资料：IMDb 人物页（外部链接）</p>
                    <a href="https://www.imdb.com/name/nm14720992/" target="_blank" rel="noreferrer" className="underline">前往 IMDb · He Ziyuan</a>
                  </div>

                  {/* 学习任务 */}
                  <div>
                    <div className="font-medium mb-1">学习任务</div>
                    <ul className="list-disc pl-5 space-y-1">
                      <li>浏览作品年表与职务信息，记录 3 条你认为最重要的创作关键词。</li>
                      <li>观看任意一部作品的片段/预告，写 50 字观察（节奏、镜头、角色关系）。</li>
                      <li>对比你当前剧组风格，写 1 条可落地的学习动作（如镜头调度/声音节奏）。</li>
                    </ul>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    {!((tasks as any).hzyLearn) ? (
                      <Button onClick={markHzyLearn}>标记已学习（+15分）</Button>
                    ) : (
                      <Badge className="bg-emerald-600">今日已学习</Badge>
                    )}
                    <Badge variant="outline">本周进度：{hzyProgressText}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right: Leaderboard + Weekly + Calendar + Settings */}
            <div className="space-y-6">
              {/* Leaderboard */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5"/> 排行榜</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {leaderboard.map((u: any, idx: number) => (
                    <div
                      key={u.name + idx}
                      className={`flex items-center justify-between rounded-lg px-2 py-2 ${
                        u.me
                          ? "bg-amber-50 dark:bg-amber-900/20 ring-1 ring-amber-300 dark:ring-amber-700"
                          : ""
                      }`}
                    >
                      <div className="flex items-center gap-3 px-1">
                        <Avatar className="h-8 w-8"><AvatarFallback>{u.name.slice(0,2).toUpperCase()}</AvatarFallback></Avatar>
                        <div className="text-sm">
                          <div className="font-medium">
                            {idx + 1}. {u.name}
                            {u.me && <Badge className="ml-2">当前账号</Badge>}
                          </div>
                          <div className="text-xs text-muted-foreground">连续 {u.streak} 天</div>
                        </div>
                      </div>
                      <div className="text-sm font-semibold">{u.points} pts</div>
                    </div>
                  ))}
                  <div className="mt-2 text-xs text-muted-foreground">完成任务、坚持认真工作可快速提升积分与名次。</div>
                </CardContent>
              </Card>

              {/* Weekly Incentive */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Gift className="h-5 w-5"/> 每周激励</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>坚持 7 日连续打卡，解锁「原子核心」徽章与奖励 100 积分。</div>
                  <div>本周挑战：完成 4 项片场任务 + 40 小时专注。</div>
                  <div className="mt-1 p-2 rounded border text-xs">特别挑战：完成「何梓源导演的电影学习」≥ 3 次（本周），自动额外 +50 分。
                    <div className="mt-1">当前：{hzyProgressText}</div>
                  </div>
                </CardContent>
              </Card>

              {/* Calendar */}
              <Card>
                <CardHeader>
                  <CardTitle>本月打卡日历</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs">
                    {["一","二","三","四","五","六","日"].map((d) => <div key={d} className="font-medium py-1">{d}</div>)}
                    {monthMatrix().map((d, i) => (
                      <div key={i} className={`h-10 sm:h-8 rounded ${d ? (Object.keys((state as any).tasksByDate).includes(fmtDate(d)) ? "bg-blue-500 text-white" : "bg-gray-200 dark:bg-gray-800") : ""}`}>{d ? d.getDate() : ""}</div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Settings */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><User className="h-5 w-5"/> 用户设置</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex gap-2 items-center">
                    <Input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="输入昵称（用于排行榜）" className="h-12 text-base" />
                    <Button onClick={setName} className="h-12 text-base">保存昵称</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* RULES */}
        <TabsContent value="rules" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>剧组管理条例</CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2 leading-relaxed">
              <p>1. 剧组军事化管理，严格考勤，上下组打卡。</p>
              <p>2. 工作期间统一上交通讯设备。</p>
              <p>3. 拍摄区域每隔五十米放置分贝仪，讲话声不得超过48分贝。</p>
              <p>4. 必须签署保密协议，不得泄露任何拍摄或工作内容。</p>
              <p>5. 接受个人信息审查，确保对组织绝对忠诚。</p>
              <p>6. 行为纪律：禁止喧哗、争执、流言、情绪化行为。</p>
              <p>7. 集体责任机制：一人违纪，全组共检。</p>
              <p>8. 剧组选举制度，自下而上推荐，自上而下批准。</p>
              <div className="pt-4">
                {!((tasks as any).rules) ? (
                  <Button onClick={acknowledgeRules}>我已阅读并同意（+30分）</Button>
                ) : (
                  <Badge className="bg-emerald-600">已确认</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <footer className="py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Shadow Ocean · Crew Study — Inspired by 学习强国式积分管理体系。
      </footer>
    </div>
  );
}
