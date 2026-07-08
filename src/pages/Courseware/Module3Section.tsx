import { useState } from "react";
import { motion } from "framer-motion";
import { MOCK_COURSE_CONTENT } from "@/data/coursecontent";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, Check, X, Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useCourse } from "@/context/CourseContext";

const data = MOCK_COURSE_CONTENT.module3;

type LangMode = "text" | "graphic" | "symbol";

export default function Module3Section() {
  const { addAnswer, setProgress, progress } = useCourse();

  const [langMode, setLangMode] = useState<LangMode>("text");
  const [proofStep, setProofStep] = useState(0);
  const [showAuxLines, setShowAuxLines] = useState(false);
  const [proofAnswers, setProofAnswers] = useState<Record<string, string>>({});
  const [proofSubmitted, setProofSubmitted] = useState(false);
  const [activeFlowStep, setActiveFlowStep] = useState<number | null>(null);

  // Model toolbox
  const [activeModel, setActiveModel] = useState<string | null>(null);
  const [draggingLine, setDraggingLine] = useState(false);
  const [lineStart, setLineStart] = useState({ x: 0, y: 0 });
  const [lineEnd, setLineEnd] = useState({ x: 0, y: 0 });
  const [drawnLines, setDrawnLines] = useState<Array<{ x1: number; y1: number; x2: number; y2: number }>>([]);

  const modelTools = [
    { id: 'cube', name: '正方体', description: '正方体是特殊的长方体，所有棱长相等，有6个面，12条棱，8个顶点。' },
    { id: 'quadrangular-pyramid', name: '四棱锥', description: '四棱锥有一个四边形底面和四个三角形侧面，顶点称为锥顶。' },
    { id: 'cuboid', name: '长方体', description: '长方体有6个矩形面，相对的面面积相等，12条棱分为长、宽、高三组。' },
    { id: 'triangular-pyramid', name: '三棱锥', description: '三棱锥有一个三角形底面和三个三角形侧面，也叫四面体。' },
    { id: 'right-prism', name: '直棱柱', description: '直棱柱的侧棱垂直于底面，侧面都是矩形，底面是多边形。' },
  ];

  const handleProofAnswer = (key: string, val: string) => {
    if (proofSubmitted) return;
    setProofAnswers((prev) => ({ ...prev, [key]: val }));
  };

  const submitProof = () => {
    const steps = data.tetrahedronExample.proofSteps.filter((s) => s.blankKey && s.options && s.answer);
    const allFilled = steps.every((s) => proofAnswers[s.blankKey!]);
    if (!allFilled) {
      toast.warning("请完成所有填空");
      return;
    }
    setProofSubmitted(true);
    const allCorrect = steps.every((s) => proofAnswers[s.blankKey!] === s.answer);
    addAnswer({
      moduleId: 3,
      questionId: "tetrahedron-proof",
      userAnswer: JSON.stringify(proofAnswers),
      correct: allCorrect,
      timestamp: Date.now(),
    });
    if (allCorrect) {
      toast.success("证明全部正确！");
      setProgress(Math.max(progress, 50));
    } else {
      toast.error("有错误，再检查一下");
    }
  };

  const isProofCorrect = (key: string) => {
    const step = data.tetrahedronExample.proofSteps.find((s) => s.blankKey === key);
    return step && proofAnswers[key] === step.answer;
  };

  return (
    <section id="module3" className="w-full py-12 md:py-20">
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div className="mb-8">
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
            模块 3 · 新知 2
          </span>
          <h2 className="mt-2 text-2xl font-bold text-foreground md:text-3xl">面面垂直判定定理</h2>
          <p className="mt-2 text-muted-foreground">从长方体探究到定理证明，掌握"线面垂直 ⇒ 面面垂直"</p>
        </div>

        {/* Cuboid Model */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-4 text-lg font-bold">一、长方体探究模型</h3>
          <p className="mb-6 text-muted-foreground">{data.cuboidModel.description}</p>

          <div className="mb-6 flex items-center justify-center rounded-xl bg-gradient-to-br from-muted/50 to-background p-6">
            <CuboidSVG />
          </div>

          <div className="rounded-lg bg-accent/10 p-4 text-foreground">
            <Lightbulb className="mr-2 inline h-4 w-4 text-primary" />
            <strong>探究结论：</strong>
            {data.cuboidModel.conclusion}
          </div>
        </motion.div>

        {/* Three Languages */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-4 text-lg font-bold">二、定理的三种语言</h3>

          <div className="mb-4 flex flex-wrap gap-2">
            {(["text", "graphic", "symbol"] as LangMode[]).map((mode) => (
              <Button
                key={mode}
                variant={langMode === mode ? "default" : "secondary"}
                size="sm"
                onClick={() => setLangMode(mode)}
              >
                {mode === "text" ? "文字语言" : mode === "graphic" ? "图形语言" : "符号语言"}
              </Button>
            ))}
          </div>

          <div className="min-h-[200px] rounded-xl bg-muted/30 p-6">
            {langMode === "text" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-lg leading-relaxed text-foreground"
              >
                <p className="font-medium">{data.threeLanguages.text}</p>
              </motion.div>
            )}
            {langMode === "graphic" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center justify-center"
              >
                <TheoremGraphicSVG />
              </motion.div>
            )}
            {langMode === "symbol" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center font-serif text-xl leading-loose text-foreground"
              >
                <p>a ⊥ α</p>
                <p>a ⊂ β</p>
                <p className="text-primary">⇒ α ⊥ β</p>
              </motion.div>
            )}
          </div>

          <div className="mt-4 text-center">
            <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
              简记：{data.threeLanguages.shorthand}
            </span>
          </div>
        </motion.div>

        {/* Theorem Proof Step by Step */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-4 text-lg font-bold">三、定理分步证明</h3>

          {/* Proof diagram */}
          <div className="mb-6 flex items-center justify-center rounded-xl bg-muted/30 p-4">
            <ProofDiagramSVG step={proofStep} />
          </div>

          <div className="mb-4 flex items-center justify-between">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setProofStep(Math.max(0, proofStep - 1))}
              disabled={proofStep === 0}
            >
              <ChevronLeft className="h-4 w-4" /> 上一步
            </Button>
            <span className="text-sm text-muted-foreground">
              {proofStep}/{data.theoremProof.length}
            </span>
            <Button
              size="sm"
              onClick={() => setProofStep(Math.min(data.theoremProof.length, proofStep + 1))}
              disabled={proofStep >= data.theoremProof.length}
            >
              下一步 <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            {data.theoremProof.slice(0, proofStep).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "rounded-lg px-4 py-2.5 text-sm",
                  i === proofStep - 1
                    ? "bg-primary/10 font-medium text-primary"
                    : "bg-muted/50 text-foreground",
                )}
              >
                {line}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tetrahedron Example */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-2 text-lg font-bold">四、例题：四面体</h3>
          <p className="mb-4 text-muted-foreground">{data.tetrahedronExample.title}</p>
          <div className="mb-4 rounded-lg bg-muted/30 p-3 text-sm">
            <strong>题目：</strong>
            {data.tetrahedronExample.problem}
          </div>

          <div className="mb-4 flex items-center justify-center rounded-xl bg-muted/20 p-4">
            <TetrahedronSVG showAux={showAuxLines} />
          </div>

          <Button variant="secondary" size="sm" onClick={() => setShowAuxLines(!showAuxLines)}>
            {showAuxLines ? "隐藏" : "作"}辅助线
          </Button>
          {showAuxLines && (
            <p className="mt-2 text-sm text-primary">
              辅助线：{data.tetrahedronExample.auxiliaryLines.join("、")}
            </p>
          )}

          {/* Proof fill in blanks */}
          <div className="mt-6">
            <h4 className="mb-3 font-semibold">证明步骤填空：</h4>
            <div className="space-y-2">
              {data.tetrahedronExample.proofSteps.map((step, i) => (
                <div
                  key={step.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg bg-muted/30 px-3 py-2 text-sm"
                >
                  <span className="font-bold text-primary">{i + 1}.</span>
                  {step.blankKey && step.options ? (
                    <select
                      value={proofAnswers[step.blankKey] || ""}
                      onChange={(e) => handleProofAnswer(step.blankKey, e.target.value)}
                      disabled={proofSubmitted}
                      className={cn(
                        "rounded border px-2 py-1 text-sm outline-none",
                        proofSubmitted
                          ? isProofCorrect(step.blankKey)
                            ? "border-success bg-success/10 text-success"
                            : "border-destructive bg-destructive/10 text-destructive"
                          : "border-input focus:border-primary",
                      )}
                    >
                      <option value="">请选择</option>
                      {step.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : null}
                  <span className="flex-1">{step.text.replace("______", "")}</span>
                  {proofSubmitted && step.blankKey && step.options && (
                    isProofCorrect(step.blankKey) ? (
                      <Check className="h-4 w-4 text-success" />
                    ) : (
                      <X className="h-4 w-4 text-destructive" />
                    )
                  )}
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3">
              {!proofSubmitted && <Button onClick={submitProof}>提交证明</Button>}
              {proofSubmitted && (
                <Button variant="secondary" onClick={() => {
                  setProofSubmitted(false);
                  setProofAnswers({});
                }}>
                  重做
                </Button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Proof Flowchart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-6 text-lg font-bold">五、证明思路流程图</h3>

          <div className="relative">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-0">
              <div className="flex overflow-x-auto pb-2 md:overflow-visible md:pb-0">
                <div className="flex items-center gap-0">
                  {data.proofFlowchart.map((item, i) => (
                    <div key={i} className="flex items-center">
                      <button
                        onClick={() => setActiveFlowStep(activeFlowStep === i ? null : i)}
                        className={cn(
                          "flex flex-col items-center rounded-xl border-2 p-3 text-center transition-all md:w-36",
                          activeFlowStep === i
                            ? "border-primary bg-primary/10 shadow-md"
                            : "border-border bg-background hover:border-primary/50",
                        )}
                      >
                        <div className={cn(
                          "mb-2 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold transition-colors",
                          activeFlowStep === i
                            ? "bg-primary text-white"
                            : "bg-primary/10 text-primary",
                        )}>
                          {i + 1}
                        </div>
                        <div className="text-xs font-semibold">{item.step}</div>
                      </button>
                      {i < data.proofFlowchart.length - 1 && (
                        <div className="flex flex-col items-center px-2 md:px-3">
                          <div className="flex h-0.5 w-4 items-center bg-muted md:w-6" />
                          <ChevronRight className="h-4 w-4 text-primary md:h-5 md:w-5" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {activeFlowStep !== null && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5"
              >
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    "bg-primary text-white",
                  )}>
                    {activeFlowStep + 1}
                  </div>
                  <div>
                    <div className="font-semibold text-primary">{data.proofFlowchart[activeFlowStep].step}</div>
                    <div className="mt-1 text-sm text-muted-foreground">{data.proofFlowchart[activeFlowStep].description}</div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Model Toolbox */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-10 rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8"
        >
          <h3 className="mb-4 text-lg font-bold">六、模型库工具箱</h3>
          <p className="mb-4 text-muted-foreground">选择一个立体模型，拖动垂线验证面面垂直判定</p>

          <div className="mb-6 flex flex-wrap gap-2">
            {modelTools.map((model) => (
              <Button
                key={model.id}
                variant={activeModel === model.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveModel(model.id)}
              >
                {model.name}
              </Button>
            ))}
          </div>

          {activeModel && (
            <div className="rounded-xl bg-muted/30 p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-primary">{modelTools.find(m => m.id === activeModel)?.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">拖动绘制垂线验证面面垂直</span>
                  {drawnLines.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDrawnLines([])}
                      className="h-7 px-2 text-xs"
                    >
                      清除线条
                    </Button>
                  )}
                </div>
              </div>
              
              <div className="relative h-64 overflow-hidden rounded-lg bg-background border">
                {activeModel === 'cube' && <CubeModelSVG />}
                {activeModel === 'quadrangular-pyramid' && <QuadrangularPyramidSVG />}
                {activeModel === 'cuboid' && <CuboidModelSVG />}
                {activeModel === 'triangular-pyramid' && <TriangularPyramidSVG />}
                {activeModel === 'right-prism' && <RightPrismSVG />}
                
                <div 
                  className="absolute inset-0 cursor-crosshair"
                  onMouseDown={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setLineStart({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                    setDraggingLine(true);
                  }}
                  onMouseMove={(e) => {
                    if (draggingLine) {
                      const rect = e.currentTarget.getBoundingClientRect();
                      setLineEnd({ x: e.clientX - rect.left, y: e.clientY - rect.top });
                    }
                  }}
                  onMouseUp={() => {
                    if (lineStart.x !== lineEnd.x || lineStart.y !== lineEnd.y) {
                      setDrawnLines(prev => [...prev, {
                        x1: lineStart.x,
                        y1: lineStart.y,
                        x2: lineEnd.x,
                        y2: lineEnd.y
                      }]);
                    }
                    setDraggingLine(false);
                    toast.info("垂线绘制完成！请观察该垂线是否垂直于某个平面");
                  }}
                  onMouseLeave={() => setDraggingLine(false)}
                />
                
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <defs>
                    <marker id="arrowhead3" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                      <polygon points="0 0, 10 3.5, 0 7" fill="#00B42A" />
                    </marker>
                  </defs>
                  
                  {drawnLines.map((line, i) => (
                    <line
                      key={i}
                      x1={line.x1}
                      y1={line.y1}
                      x2={line.x2}
                      y2={line.y2}
                      stroke="#00B42A"
                      strokeWidth="3"
                      strokeDasharray="6 3"
                      markerEnd="url(#arrowhead3)"
                    />
                  ))}
                  
                  {draggingLine && (
                    <line
                      x1={lineStart.x}
                      y1={lineStart.y}
                      x2={lineEnd.x}
                      y2={lineEnd.y}
                      stroke="#00B42A"
                      strokeWidth="3"
                      strokeDasharray="6 3"
                      markerEnd="url(#arrowhead3)"
                    />
                  )}
                </svg>
              </div>

              <div className="mt-3 text-sm text-muted-foreground">
                <p>{modelTools.find(m => m.id === activeModel)?.description}</p>
                <p className="mt-1 text-primary">提示：拖动绘制一条线，观察它是否垂直于某个平面</p>
              </div>
            </div>
          )}

          {!activeModel && (
            <div className="flex h-64 items-center justify-center rounded-lg bg-muted/50 text-muted-foreground">
              请从上方选择一个立体模型开始探究
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

// ========== SVG Components ==========

function CuboidSVG() {
  return (
    <svg viewBox="0 0 300 220" className="h-52 w-full max-w-sm">
      {/* Bottom face */}
      <polygon points="50,180 220,180 260,150 90,150" fill="rgba(22,93,255,0.1)" stroke="#165DFF" strokeWidth="1.5" />
      {/* Top face */}
      <polygon points="50,70 220,70 260,40 90,40" fill="rgba(255,125,0,0.1)" stroke="#FF7D00" strokeWidth="1.5" />
      {/* Left face ABB1A1 - highlighted */}
      <polygon
        points="50,70 50,180 90,150 90,40"
        fill="rgba(0,180,42,0.2)"
        stroke="#00B42A"
        strokeWidth="2"
      />
      {/* Right face */}
      <polygon points="220,70 220,180 260,150 260,40" fill="rgba(22,93,255,0.05)" stroke="#165DFF" strokeWidth="1" />
      {/* Front face */}
      <polygon points="50,180 220,180 220,70 50,70" fill="none" stroke="#165DFF" strokeWidth="1.5" />

      {/* AA1 - the perpendicular edge, highlighted */}
      <line x1="50" y1="70" x2="50" y2="180" stroke="#F53F3F" strokeWidth="3" />
      <text x="30" y="130" fill="#F53F3F" fontSize="11" fontWeight="bold">
        AA₁⊥底
      </text>

      {/* Labels - bottom face ABCD */}
      <text x="40" y="195" fontSize="10" fill="#333">A</text>
      <text x="225" y="195" fontSize="10" fill="#333">B</text>
      <text x="265" y="155" fontSize="10" fill="#333">C</text>
      <text x="85" y="155" fontSize="10" fill="#333">D</text>
      {/* Labels - top face A₁B₁C₁D₁ */}
      <text x="40" y="65" fontSize="10" fill="#333">A₁</text>
      <text x="225" y="65" fontSize="10" fill="#333">B₁</text>
      <text x="265" y="35" fontSize="10" fill="#333">C₁</text>
      <text x="85" y="35" fontSize="10" fill="#333">D₁</text>
    </svg>
  );
}

function TheoremGraphicSVG() {
  return (
    <svg viewBox="0 0 300 220" className="h-48 w-full max-w-sm">
      <defs>
        <linearGradient id="alphaGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(22, 93, 255, 0.1)" />
          <stop offset="100%" stopColor="rgba(22, 93, 255, 0.2)" />
        </linearGradient>
        <linearGradient id="betaGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255, 125, 0, 0.1)" />
          <stop offset="100%" stopColor="rgba(255, 125, 0, 0.2)" />
        </linearGradient>
      </defs>

      {/* Plane α (horizontal base plane) */}
      <polygon
        points="40,200 260,200 230,160 70,160"
        fill="url(#alphaGrad)"
        stroke="#165DFF"
        strokeWidth="1.5"
      />
      <text x="250" y="195" fill="#165DFF" fontSize="14" fontWeight="bold">α</text>

      {/* Plane β (vertical front plane) */}
      <polygon
        points="120,40 180,40 200,180 100,180"
        fill="url(#betaGrad)"
        stroke="#FF7D00"
        strokeWidth="1.5"
      />
      <text x="190" y="50" fill="#FF7D00" fontSize="14" fontWeight="bold">β</text>

      {/* Intersection line l (edge where planes meet) */}
      <line x1="120" y1="180" x2="180" y2="180" stroke="#333" strokeWidth="2" />
      <text x="185" y="185" fontSize="12" fontWeight="bold" fill="#333">l</text>

      {/* Line a (perpendicular to α, inside β) */}
      <line x1="150" y1="60" x2="150" y2="200" stroke="#F53F3F" strokeWidth="2.5" />
      
      {/* Arrowhead on line a */}
      <polygon points="150,55 145,65 155,65" fill="#F53F3F" />
      <polygon points="150,200 145,190 155,190" fill="#F53F3F" />
      
      <text x="155" y="120" fill="#F53F3F" fontSize="13" fontWeight="bold">a</text>

      {/* Right angle marks showing a ⊥ α */}
      <path d="M 140 200 L 140 190 L 150 190" fill="none" stroke="#F53F3F" strokeWidth="1.5" />
      <path d="M 160 200 L 160 190 L 150 190" fill="none" stroke="#F53F3F" strokeWidth="1.5" />

      {/* Additional perpendicular lines in α to show a ⊥ α */}
      <line x1="80" y1="180" x2="220" y2="180" stroke="#333" strokeWidth="1" strokeDasharray="4 3" />
      <text x="70" y="185" fontSize="10" fill="#333">m</text>

      {/* Labels showing key relationships */}
      <g transform="translate(20, 30)">
        <rect x="0" y="0" width="80" height="50" rx="6" fill="rgba(248, 250, 252, 0.9)" stroke="#E2E8F0" strokeWidth="1" />
        <text x="10" y="18" fontSize="11" fill="#64748B">条件：</text>
        <text x="10" y="33" fontSize="11" fill="#165DFF">a ⊥ α</text>
        <text x="10" y="48" fontSize="11" fill="#FF7D00">a ⊂ β</text>
      </g>

      <g transform="translate(200, 30)">
        <rect x="0" y="0" width="70" height="35" rx="6" fill="rgba(0, 180, 42, 0.1)" stroke="#00B42A" strokeWidth="1.5" />
        <text x="15" y="24" fontSize="14" fontWeight="bold" fill="#00B42A">α ⊥ β</text>
      </g>
    </svg>
  );
}

function ProofDiagramSVG({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 300 220" className="h-40 w-full max-w-sm">
      <defs>
        <linearGradient id="proofAlphaGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(22, 93, 255, 0.08)" />
          <stop offset="100%" stopColor="rgba(22, 93, 255, 0.15)" />
        </linearGradient>
        <linearGradient id="proofBetaGrad" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255, 125, 0, 0.08)" />
          <stop offset="100%" stopColor="rgba(255, 125, 0, 0.15)" />
        </linearGradient>
      </defs>

      {/* Plane α - always visible */}
      <polygon
        points="40,200 260,200 230,160 70,160"
        fill="url(#proofAlphaGrad)"
        stroke="#165DFF"
        strokeWidth="1.5"
      />
      <text x="250" y="195" fill="#165DFF" fontSize="12" fontWeight="bold">α</text>

      {/* Plane β - appears at step 1 */}
      <polygon
        points="120,40 180,40 200,180 100,180"
        fill={step >= 1 ? "url(#proofBetaGrad)" : "none"}
        stroke={step >= 1 ? "#FF7D00" : "#ccc"}
        strokeWidth={step >= 1 ? "1.5" : "1"}
        strokeDasharray={step >= 1 ? "none" : "4 3"}
      />
      <text x="190" y="50" fill={step >= 1 ? "#FF7D00" : "#999"} fontSize="12" fontWeight="bold">β</text>

      {/* Intersection line l */}
      <line x1="120" y1="180" x2="180" y2="180" stroke="#333" strokeWidth="2" />
      <text x="185" y="185" fontSize="11" fontWeight="bold" fill="#333">l</text>

      {/* Line a - appears at step 2 */}
      {step >= 2 && (
        <>
          <line x1="150" y1="60" x2="150" y2="200" stroke="#F53F3F" strokeWidth="2.5" />
          <polygon points="150,55 145,65 155,65" fill="#F53F3F" />
          <text x="155" y="120" fill="#F53F3F" fontSize="12" fontWeight="bold">a</text>
        </>
      )}

      {/* Right angle marks - appear at step 3 */}
      {step >= 3 && (
        <>
          <path d="M 140 200 L 140 190 L 150 190" fill="none" stroke="#F53F3F" strokeWidth="1.5" />
          <path d="M 160 200 L 160 190 L 150 190" fill="none" stroke="#F53F3F" strokeWidth="1.5" />
        </>
      )}

      {/* Dihedral angle arc - appears at step 4 */}
      {step >= 4 && (
        <path
          d="M 130 180 A 20 20 0 0 0 170 180"
          fill="none"
          stroke="#00B42A"
          strokeWidth="2"
          strokeDasharray="5 3"
        />
      )}

      {/* α ⊥ β label - appears at step 5 */}
      {step >= 5 && (
        <g transform="translate(200, 30)">
          <rect x="0" y="0" width="60" height="30" rx="6" fill="rgba(0, 180, 42, 0.1)" stroke="#00B42A" strokeWidth="1.5" />
          <text x="12" y="22" fontSize="13" fontWeight="bold" fill="#00B42A">α ⊥ β</text>
        </g>
      )}

      {/* Step label */}
      <g transform="translate(20, 30)">
        <rect x="0" y="0" width="70" height="30" rx="6" fill="rgba(248, 250, 252, 0.9)" stroke="#E2E8F0" strokeWidth="1" />
        <text x="8" y="22" fontSize="12" fill="#64748B">步骤 {step}</text>
      </g>
    </svg>
  );
}

function TetrahedronSVG({ showAux }: { showAux: boolean }) {
  // Tetrahedron ABSC with equilateral triangle faces
  // Base triangle ABC, apex S
  return (
    <svg viewBox="0 0 280 220" className="h-48 w-full max-w-xs">
      {/* Base triangle ABC */}
      <polygon
        points="60,180 220,180 140,100"
        fill="rgba(22,93,255,0.1)"
        stroke="#165DFF"
        strokeWidth="1.5"
      />

      {/* Apex S */}
      <circle cx="140" cy="40" r="3" fill="#FF7D00" />
      <text x="145" y="38" fontSize="11" fill="#FF7D00" fontWeight="bold">S</text>

      {/* Edges SA, SB, SC */}
      <line x1="140" y1="40" x2="60" y2="180" stroke="#333" strokeWidth="1.5" />
      <line x1="140" y1="40" x2="220" y2="180" stroke="#333" strokeWidth="1.5" />
      <line x1="140" y1="40" x2="140" y2="100" stroke="#333" strokeWidth="1" strokeDasharray="3 2" />

      {/* Auxiliary lines SD, AD */}
      {showAux && (
        <>
          {/* D is midpoint of BC */}
          <circle cx="140" cy="180" r="3" fill="#00B42A" />
          <text x="145" y="198" fontSize="11" fill="#00B42A" fontWeight="bold">D</text>

          {/* SD */}
          <line x1="140" y1="40" x2="140" y2="180" stroke="#00B42A" strokeWidth="2" strokeDasharray="5 3" />
          {/* AD */}
          <line x1="140" y1="100" x2="140" y2="180" stroke="#F53F3F" strokeWidth="2" />

          {/* Highlight plane SDA */}
          <polygon
            points="140,40 140,180 140,100"
            fill="rgba(0,180,42,0.1)"
            stroke="none"
          />
        </>
      )}

      {/* Labels */}
      <text x="45" y="195" fontSize="11" fill="#333">B</text>
      <text x="225" y="195" fontSize="11" fill="#333">C</text>
      <text x="130" y="95" fontSize="11" fill="#333">A</text>
    </svg>
  );
}

// ========== Model Toolbox SVG Components ==========

function CubeModelSVG() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <linearGradient id="cubeGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(22, 93, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(22, 93, 255, 0.3)" />
        </linearGradient>
        <linearGradient id="cubeGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 125, 0, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 125, 0, 0.3)" />
        </linearGradient>
        <linearGradient id="cubeGrad3" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(0, 180, 42, 0.15)" />
          <stop offset="100%" stopColor="rgba(0, 180, 42, 0.3)" />
        </linearGradient>
      </defs>

      <polygon points="50,100 150,100 180,70 80,70" fill="url(#cubeGrad1)" stroke="#165DFF" strokeWidth="1.5" />
      <polygon points="50,100 80,70 80,20 50,50" fill="url(#cubeGrad2)" stroke="#FF7D00" strokeWidth="1.5" />
      <polygon points="150,100 180,70 180,20 150,50" fill="url(#cubeGrad3)" stroke="#00B42A" strokeWidth="1.5" />
      <polygon points="50,100 50,50 150,50 150,100" fill="rgba(22,93,255,0.08)" stroke="#165DFF" strokeWidth="1.5" />
      <polygon points="80,70 80,20 180,20 180,70" fill="rgba(255,125,0,0.08)" stroke="#FF7D00" strokeWidth="1.5" />

      <line x1="50" y1="50" x2="80" y2="20" stroke="#333" strokeWidth="1" />
      <line x1="150" y1="50" x2="180" y2="20" stroke="#333" strokeWidth="1" />
      <line x1="80" y1="70" x2="180" y2="70" stroke="#333" strokeWidth="1" />

      <text x="40" y="110" fontSize="10" fill="#333">A</text>
      <text x="155" y="110" fontSize="10" fill="#333">B</text>
      <text x="185" y="65" fontSize="10" fill="#333">C</text>
      <text x="75" y="65" fontSize="10" fill="#333">D</text>
      <text x="40" y="45" fontSize="10" fill="#333">A₁</text>
      <text x="155" y="45" fontSize="10" fill="#333">B₁</text>
      <text x="185" y="15" fontSize="10" fill="#333">C₁</text>
      <text x="75" y="15" fontSize="10" fill="#333">D₁</text>
    </svg>
  );
}

function QuadrangularPyramidSVG() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <polygon points="40,150 160,150 180,120 60,120" fill="rgba(22,93,255,0.15)" stroke="#165DFF" strokeWidth="1.5" />
      <line x1="100" y1="40" x2="40" y2="150" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="100" y1="40" x2="160" y2="150" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="100" y1="40" x2="180" y2="120" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="100" y1="40" x2="60" y2="120" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="40" y1="150" x2="60" y2="120" stroke="#165DFF" strokeWidth="1" />
      <line x1="160" y1="150" x2="180" y2="120" stroke="#165DFF" strokeWidth="1" />

      <circle cx="100" cy="40" r="3" fill="#FF7D00" />
      <text x="95" y="30" fontSize="10" fill="#FF7D00" fontWeight="bold">P</text>
      <text x="30" y="155" fontSize="10" fill="#333">A</text>
      <text x="165" y="155" fontSize="10" fill="#333">B</text>
      <text x="185" y="115" fontSize="10" fill="#333">C</text>
      <text x="50" y="115" fontSize="10" fill="#333">D</text>
    </svg>
  );
}

function CuboidModelSVG() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <linearGradient id="cuboidGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(22, 93, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(22, 93, 255, 0.3)" />
        </linearGradient>
        <linearGradient id="cuboidGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 125, 0, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 125, 0, 0.3)" />
        </linearGradient>
      </defs>

      <polygon points="30,120 170,120 190,100 50,100" fill="url(#cuboidGrad1)" stroke="#165DFF" strokeWidth="1.5" />
      <polygon points="30,120 50,100 50,50 30,70" fill="url(#cuboidGrad2)" stroke="#FF7D00" strokeWidth="1.5" />
      <polygon points="170,120 190,100 190,50 170,70" fill="rgba(0,180,42,0.15)" stroke="#00B42A" strokeWidth="1.5" />
      <polygon points="30,120 30,70 170,70 170,120" fill="rgba(22,93,255,0.08)" stroke="#165DFF" strokeWidth="1.5" />
      <polygon points="50,100 50,50 190,50 190,100" fill="rgba(255,125,0,0.08)" stroke="#FF7D00" strokeWidth="1.5" />

      <line x1="30" y1="70" x2="50" y2="50" stroke="#333" strokeWidth="1" />
      <line x1="170" y1="70" x2="190" y2="50" stroke="#333" strokeWidth="1" />
      <line x1="50" y1="100" x2="190" y2="100" stroke="#333" strokeWidth="1" />

      <text x="20" y="125" fontSize="10" fill="#333">A</text>
      <text x="175" y="125" fontSize="10" fill="#333">B</text>
      <text x="195" y="95" fontSize="10" fill="#333">C</text>
      <text x="45" y="95" fontSize="10" fill="#333">D</text>
      <text x="20" y="65" fontSize="10" fill="#333">A₁</text>
      <text x="175" y="65" fontSize="10" fill="#333">B₁</text>
      <text x="195" y="45" fontSize="10" fill="#333">C₁</text>
      <text x="45" y="45" fontSize="10" fill="#333">D₁</text>
    </svg>
  );
}

function TriangularPyramidSVG() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <polygon points="50,150 150,150 100,120" fill="rgba(22,93,255,0.15)" stroke="#165DFF" strokeWidth="1.5" />
      <line x1="100" y1="50" x2="50" y2="150" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="100" y1="50" x2="150" y2="150" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="100" y1="50" x2="100" y2="120" stroke="#FF7D00" strokeWidth="1.5" />

      <circle cx="100" cy="50" r="3" fill="#FF7D00" />
      <text x="95" y="40" fontSize="10" fill="#FF7D00" fontWeight="bold">P</text>
      <text x="40" y="155" fontSize="10" fill="#333">A</text>
      <text x="155" y="155" fontSize="10" fill="#333">B</text>
      <text x="100" y="115" fontSize="10" fill="#333">C</text>
    </svg>
  );
}

function RightPrismSVG() {
  return (
    <svg viewBox="0 0 200 200" className="h-full w-full">
      <defs>
        <linearGradient id="prismGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(22, 93, 255, 0.15)" />
          <stop offset="100%" stopColor="rgba(22, 93, 255, 0.3)" />
        </linearGradient>
        <linearGradient id="prismGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(255, 125, 0, 0.15)" />
          <stop offset="100%" stopColor="rgba(255, 125, 0, 0.3)" />
        </linearGradient>
      </defs>

      <polygon points="40,140 160,140 100,110" fill="url(#prismGrad1)" stroke="#165DFF" strokeWidth="1.5" />
      <polygon points="60,60 140,60 100,30" fill="url(#prismGrad2)" stroke="#FF7D00" strokeWidth="1.5" />
      <line x1="40" y1="140" x2="60" y2="60" stroke="#333" strokeWidth="1.5" />
      <line x1="160" y1="140" x2="140" y2="60" stroke="#333" strokeWidth="1.5" />
      <line x1="100" y1="110" x2="100" y2="30" stroke="#333" strokeWidth="1.5" />
      <polygon points="40,140 160,140 140,60 60,60" fill="rgba(0,180,42,0.1)" stroke="#00B42A" strokeWidth="1.5" />

      <text x="30" y="145" fontSize="10" fill="#333">A</text>
      <text x="165" y="145" fontSize="10" fill="#333">B</text>
      <text x="100" y="105" fontSize="10" fill="#333">C</text>
      <text x="55" y="55" fontSize="10" fill="#333">A₁</text>
      <text x="145" y="55" fontSize="10" fill="#333">B₁</text>
      <text x="100" y="25" fontSize="10" fill="#333">C₁</text>
    </svg>
  );
}
