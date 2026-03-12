import { Outlet } from 'react-router-dom';

export default function PublicLayout() {
  return (
    <div className="bg-white font-sans antialiased text-slate-900 min-h-screen flex flex-col">
      <Outlet />
    </div>
  );
}
