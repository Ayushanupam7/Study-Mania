import { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  Home,
  Clock,
  BookOpen,
  FileText,
  Calendar,
  History,
  Settings as SettingsIcon,
} from "lucide-react";
import { useStudyContext } from "@/context/StudyContext";

const Sidebar = () => {
  const [location] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const {
    subjectsCount,
    flashcardsCount,
    plannerItemsCount,
    todayStudyHours,
  } = useStudyContext();

  const toggleSidebar = () => setCollapsed(!collapsed);

  const formatStudyTime = (hours) => {
    if (!hours) return "0h";
    const h = Math.floor(hours);
    const m = Math.round((hours % 1) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const menuItems = [
    { path: "/", label: "Dashboard", icon: <Home />, count: null },
    {
      path: "/study-time",
      label: "Study Time",
      icon: <Clock />,
      count: formatStudyTime(todayStudyHours),
    },
    {
      path: "/subjects",
      label: "Subjects",
      icon: <BookOpen />,
      count: subjectsCount,
    },
    {
      path: "/flashbook",
      label: "Flashbook",
      icon: <FileText />,
      count: flashcardsCount,
    },
    {
      path: "/planner",
      label: "Planner",
      icon: <Calendar />,
      count: plannerItemsCount,
    },
    { path: "/history", label: "History", icon: <History />, count: null },
  ];

  const settingsItem = {
    path: "/settings",
    label: "Settings",
    icon: <SettingsIcon />,
    count: 1,
  };

  return (
    <aside
      className={`group/sidebar transition-all duration-300 ease-in-out relative ${
        collapsed ? "w-20" : "w-60"
      } animated-gradient border-r border-white/20 flex flex-col h-full overflow-hidden`}
      style={{ backdropFilter: "blur(12px)" }}
    >
      {/* Logo */}
      <div className="p-4">
        <div className="flex items-center space-x-2">
          <img
            src="/logo8.png"
            alt="App Logo"
            className="h-7 w-7 object-contain transition-transform duration-300 hover:scale-110"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
          <span
            className={`text-xl font-bold text-white tracking-tight transition-all duration-300 overflow-hidden whitespace-nowrap ${
              collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
            }`}
          >
            StudyMania
          </span>
        </div>
      </div>

      {/* Menu Label */}
      <div
        className={`px-4 py-2 text-xs text-white/80 font-medium uppercase tracking-wider flex justify-between transition-all duration-300 ${
          collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
        }`}
      >
        <span>Menu</span>
        <span className="bg-white/10 px-1.5 py-0.5 rounded-md">{menuItems.length}</span>
      </div>

      {/* Navigation */}
      <nav className="px-2 py-2 flex-grow">
        <ul className="space-y-1.5">
          {menuItems.map((item) => {
            const isActive = location === item.path;
            return (
              <li key={item.path}>
                <Link href={item.path}>
                  <a
                    className={`flex items-center px-3 py-3 h-12 rounded-lg transition-all group ${
                      isActive
                        ? "bg-white/20 text-white shadow-md"
                        : "text-white/90 hover:bg-white/10 hover:shadow-sm"
                    } ${collapsed ? "justify-center" : "justify-between"}`}
                  >
                    <div
                      className={`flex items-center transition-all duration-300 ${
                        collapsed
                          ? "justify-center w-full"
                          : "justify-start space-x-3"
                      }`}
                    >
                      <item.icon.type
                        className={`h-5 w-5 transition-all duration-200 ${
                          isActive
                            ? "text-white scale-105"
                            : "text-white/80 group-hover:text-white group-hover:scale-105"
                        }`}
                      />
                      <span
                        className={`text-sm font-medium transition-all duration-300 overflow-hidden whitespace-nowrap ${
                          collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                    {item.count && (
                      <span
                        className={`bg-white/20 text-white text-xs font-semibold px-2 py-1 rounded-full transition-all duration-300 ${
                          collapsed
                            ? "opacity-0 w-0"
                            : "opacity-100 w-auto"
                        } ${isActive ? "bg-white/30" : ""}`}
                      >
                        {item.count}
                      </span>
                    )}
                  </a>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Toggle Button */}
      <div className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 group/sidebar">
        <div className="w-2 h-20 absolute left-full top-1/2 -translate-y-1/2" />
        <button
          onClick={toggleSidebar}
          className="opacity-0 group-hover/sidebar:opacity-100 w-8 h-8 bg-white/80 border border-white/30 rounded-full shadow-lg flex items-center justify-center hover:bg-white hover:shadow-md transition-all duration-300 group"
          title="Toggle Sidebar"
          aria-label="Toggle sidebar"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`w-5 h-5 text-slate-800 transform transition-transform duration-300 ${
              collapsed ? "rotate-180" : ""
            }`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
      </div>

      {/* Settings Label */}
      <div
        className={`px-4 py-2 text-xs text-white/80 font-medium uppercase tracking-wider flex justify-between mt-auto transition-all duration-300 ${
          collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
        }`}
      >
        <span>Settings</span>
        <span className="bg-white/10 px-1.5 py-0.5 rounded-md">{settingsItem.count}</span>
      </div>

      {/* Settings Navigation */}
      <nav className="px-2 py-2 mb-4">
        <ul>
          <li>
            <Link href={settingsItem.path}>
              <a
                className={`flex items-center px-3 py-3 h-12 rounded-lg transition-all ${
                  location === settingsItem.path
                    ? "bg-white/20 text-white shadow-md"
                    : "text-white/90 hover:bg-white/10 hover:shadow-sm"
                } ${collapsed ? "justify-center" : "justify-between"}`}
              >
                <div
                  className={`flex items-center transition-all duration-300 ${
                    collapsed
                      ? "justify-center w-full"
                      : "justify-start space-x-3"
                  }`}
                >
                  <settingsItem.icon.type 
                    className={`h-5 w-5 transition-all duration-200 ${
                      location === settingsItem.path
                        ? "text-white scale-105"
                        : "text-white/80 hover:text-white hover:scale-105"
                    }`} 
                  />
                  <span
                    className={`text-sm font-medium transition-all duration-300 overflow-hidden whitespace-nowrap ${
                      collapsed ? "opacity-0 w-0" : "opacity-100 w-auto"
                    }`}
                  >
                    {settingsItem.label}
                  </span>
                </div>
              </a>
            </Link>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;