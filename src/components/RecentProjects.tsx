import { FileVideo, Clock, FolderOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { Store } from "@tauri-apps/plugin-store";

interface Project {
  id: string;
  name: string;
  path: string;
  lastModified: string;
  timestamp: number;
}

const STORE_FILENAME = "recent_projects.json";
const STORE_KEY = "projects";

export default function RecentProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    const initStore = async () => {
      try {
        const newStore = await Store.load(STORE_FILENAME);
        setStore(newStore);

        const savedProjects = await newStore.get<Project[]>(STORE_KEY);
        if (savedProjects) {
          setProjects(savedProjects);
        }
      } catch (error) {
        console.error("Failed to initialize store:", error);
      }
    };

    initStore();
  }, []);

  const addDummyProject = async () => {
    if (!store) return;

    const timestamp = Date.now();
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: `Project_${new Date().toLocaleTimeString().replace(/:/g, "-")}.mp4`,
      path: `C:/Users/User/Videos/Project_${timestamp}.mp4`,
      lastModified: "Just now",
      timestamp: timestamp,
    };

    const updatedProjects = [newProject, ...projects];
    setProjects(updatedProjects);

    try {
      await store.set(STORE_KEY, updatedProjects);
      await store.save();
    } catch (error) {
      console.error("Failed to save project:", error);
    }
  };

  return (
    <div className="recent-projects">
      <div className="section-header">
        <h2>Recent Projects</h2>
        <button className="view-all-btn">View All</button>
      </div>

      <div className="projects-list">
        {projects.map((project) => (
          <div key={project.id} className="project-card">
            <div className="project-icon">
              <FileVideo size={24} />
            </div>
            <div className="project-info">
              <div className="project-name">{project.name}</div>
              <div className="project-path">{project.path}</div>
            </div>
            <div className="project-meta">
              <Clock size={14} />
              <span>{project.lastModified}</span>
            </div>
          </div>
        ))}

        {projects.length === 0 && (
          <div className="empty-state">
            <p>No recent projects found.</p>
          </div>
        )}
      </div>

      <button className="new-project-btn" onClick={addDummyProject}>
        <FolderOpen
          size={16}
          style={{
            marginRight: "8px",
            display: "inline-block",
            verticalAlign: "middle",
          }}
        />
        Open Project (Simulate)
      </button>
    </div>
  );
}
