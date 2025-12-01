import { Scissors, Film, Image as ImageIcon, ArrowRight } from "lucide-react";

interface Tool {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const tools: Tool[] = [
  {
    id: "trimmer",
    name: "Video Trimmer",
    description: "Cut and trim unwanted parts from your videos.",
    icon: <Scissors size={32} />,
    color: "#3b82f6", // blue
  },
  {
    id: "joiner",
    name: "Video Joiner",
    description: "Merge multiple video clips into a single file.",
    icon: <Film size={32} />,
    color: "#10b981", // green
  },
  {
    id: "extractor",
    name: "Frame Extractor",
    description: "Extract high-quality images from video frames.",
    icon: <ImageIcon size={32} />,
    color: "#8b5cf6", // purple
  },
];

export default function QuickTools({
  onSelectTool,
}: {
  onSelectTool: (id: string) => void;
}) {
  return (
    <div className="quick-tools">
      <div className="section-header">
        <h2>Quick Tools</h2>
      </div>

      <div className="tools-grid">
        {tools.map((tool) => (
          <div
            key={tool.id}
            className="tool-card cursor-pointer hover:scale-[1.02] transition-transform"
            style={{ "--tool-color": tool.color } as React.CSSProperties}
            onClick={() => onSelectTool(tool.id)}
          >
            <div className="tool-icon-wrapper">{tool.icon}</div>
            <div className="tool-content">
              <h3>{tool.name}</h3>
              <p>{tool.description}</p>
            </div>
            <div className="tool-action">
              <ArrowRight size={20} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
