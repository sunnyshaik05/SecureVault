import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

function MainLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#E7ECF5]">
      
      {/* Sidebar */}
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      {/* Topbar */}
      <Topbar collapsed={collapsed} />

      {/* Main Content */}
      <main
        className={`min-h-screen pt-[78px] transition-all duration-300 ${
          collapsed ? "ml-[72px]" : "ml-[305px]"
        }`}
      >
        <div className="min-h-[calc(100vh-78px)] px-7 py-7">
          {children}
        </div>
      </main>

    </div>
  );
}

export default MainLayout;