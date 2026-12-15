// Tiny skeleton "pages" that hint at each template's layout.
function Bar({ w = '100%', color, className = '' }) {
  return (
    <div
      className={`h-1 rounded-full ${color ? '' : 'bg-slate-200'} ${className}`}
      style={{ width: w, backgroundColor: color }}
    />
  );
}

function Block({ accent, lines = [100, 92, 85] }) {
  return (
    <div className="space-y-1.5">
      <Bar w="35%" color={accent} className="!h-1.5" />
      {lines.map((w, i) => (
        <Bar key={i} w={`${w}%`} />
      ))}
    </div>
  );
}

function Classic({ accent }) {
  return (
    <div className="space-y-3 p-4">
      <div className="space-y-1.5">
        <Bar w="55%" color={accent} className="!h-2" />
        <Bar w="35%" />
      </div>
      <div className="h-px bg-slate-200" />
      <Block accent={accent} />
      <Block accent={accent} lines={[100, 88, 95, 70]} />
      <Block accent={accent} lines={[100, 80]} />
    </div>
  );
}

function Sidebar({ accent }) {
  return (
    <div className="flex h-full">
      <div className="w-[34%] space-y-3 p-3" style={{ backgroundColor: `${accent}15` }}>
        <div className="mx-auto h-9 w-9 rounded-full" style={{ backgroundColor: accent }} />
        <Block accent={accent} lines={[90, 75, 85]} />
        <Block accent={accent} lines={[80, 90]} />
      </div>
      <div className="flex-1 space-y-3 p-3">
        <div className="space-y-1.5">
          <Bar w="70%" color={accent} className="!h-2" />
          <Bar w="45%" />
        </div>
        <Block accent={accent} />
        <Block accent={accent} lines={[100, 90, 94, 60]} />
      </div>
    </div>
  );
}

function Banner({ accent }) {
  return (
    <div>
      <div className="space-y-1.5 p-4" style={{ backgroundColor: accent }}>
        <div className="h-2 w-1/2 rounded-full bg-white" />
        <div className="h-1 w-1/3 rounded-full bg-white/60" />
      </div>
      <div className="space-y-3 p-4">
        <Block accent={accent} />
        <div className="grid grid-cols-2 gap-3">
          <Block accent={accent} lines={[100, 80]} />
          <Block accent={accent} lines={[90, 100]} />
        </div>
        <Block accent={accent} lines={[100, 85, 92]} />
      </div>
    </div>
  );
}

function Minimal({ accent }) {
  return (
    <div className="space-y-4 p-5">
      <div className="flex flex-col items-center space-y-1.5">
        <Bar w="45%" color={accent} className="!h-2" />
        <Bar w="30%" />
      </div>
      <Block accent={accent} lines={[100, 90]} />
      <Block accent={accent} lines={[100, 85, 70]} />
      <Block accent={accent} lines={[95, 80]} />
    </div>
  );
}

const layouts = { classic: Classic, sidebar: Sidebar, banner: Banner, minimal: Minimal };

export default function TemplateThumbnail({ layout, accent }) {
  const Layout = layouts[layout] ?? Classic;
  return (
    <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-white ring-1 ring-slate-200">
      <Layout accent={accent} />
    </div>
  );
}