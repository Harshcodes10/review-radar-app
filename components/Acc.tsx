import Icon from './Icon';
export default function Acc({ title, meta, open, children }: { title: string; meta?: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="pane acc" open={open}>
      <summary><span className="chev"><Icon name="chev" size={15} /></span><span style={{ fontSize: 15, fontWeight: 700 }}>{title}</span>{meta && <span className="faint" style={{ fontSize: 13 }}>{meta}</span>}</summary>
      <div className="inner">{children}</div>
    </details>
  );
}
