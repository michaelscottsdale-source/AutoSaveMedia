
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, 
  FolderPlus, 
  Settings, 
  Image as ImageIcon, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Plus, 
  ChevronRight,
  Smartphone,
  Info,
  Check,
  Target,
  FileDown,
  MapPin,
  X,
  Zap,
  ArrowRight,
  Search,
  Layers,
  SortAsc,
  Cloud,
  CloudCheck,
  LogOut,
  Database,
  HardDrive,
  Activity
} from 'lucide-react';
import { Attachment, Folder } from './types';
import { suggestFolder } from './services/geminiService';

interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'image' | 'video';
}

const APP_DESCRIPTION = "Production-grade Android automation. Automatically downloads, saves, and categorizes SMS/MMS attachments using Google Gemini AI and Firebase Cloud Storage.";

const MOCK_ATTACHMENTS: Attachment[] = [
  {
    id: '1',
    url: 'https://picsum.photos/seed/picsum/400/300',
    type: 'image',
    sender: '+1 (555) 012-3456',
    timestamp: new Date(),
    suggestedFolder: 'Family',
    status: 'saved',
    messageText: "Look at the kids at the park today!"
  },
  {
    id: '2',
    url: 'https://picsum.photos/seed/work/400/300',
    type: 'image',
    sender: 'Office Manager',
    timestamp: new Date(Date.now() - 3600000),
    suggestedFolder: 'Work',
    status: 'saved',
    messageText: "Here is the scan of the invoice."
  }
];

const INITIAL_FOLDERS: Folder[] = [
  { id: 'f1', name: 'Family', count: 124 },
  { id: 'f2', name: 'Work', count: 45 },
  { id: 'f3', name: 'Memes', count: 890 },
  { id: 'f4', name: 'Receipts', count: 12 },
];

type SortOption = 'name' | 'count';

export default function App() {
  const [user, setUser] = useState<{ name: string; email: string; photo: string } | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [attachments, setAttachments] = useState<Attachment[]>(MOCK_ATTACHMENTS);
  const [folders, setFolders] = useState<Folder[]>(INITIAL_FOLDERS);
  const [targetFolderId, setTargetFolderId] = useState<string>('f1');
  const [activeTab, setActiveTab] = useState<'incoming' | 'folders' | 'settings'>('incoming');
  const [isAutoSaveEnabled, setIsAutoSaveEnabled] = useState(true);
  const [isNotificationsEnabled, setIsNotificationsEnabled] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notification, setNotification] = useState<AppNotification | null>(null);
  const [cloudStatus, setCloudStatus] = useState<'synced' | 'syncing' | 'offline'>('synced');

  // Search and Sort states
  const [folderSearchQuery, setFolderSearchQuery] = useState('');
  const [folderSortBy, setFolderSortBy] = useState<SortOption>('name');

  const activeFolder = folders.find(f => f.id === targetFolderId) || folders[0];

  const filteredAndSortedFolders = useMemo(() => {
    let result = [...folders];
    if (folderSearchQuery.trim()) {
      const query = folderSearchQuery.toLowerCase();
      result = result.filter(f => f.name.toLowerCase().includes(query));
    }
    result.sort((a, b) => {
      if (folderSortBy === 'name') return a.name.localeCompare(b.name);
      return b.count - a.count;
    });
    return result;
  }, [folders, folderSearchQuery, folderSortBy]);

  const triggerNotification = (type: 'image' | 'video', folderName: string) => {
    if (!isNotificationsEnabled) return;
    const id = Math.random().toString(36).substr(2, 9);
    setNotification({
      id,
      title: 'MediaAutoSave Pro',
      message: `New ${type} synced to ${folderName}`,
      type
    });
    setTimeout(() => {
      setNotification(current => current?.id === id ? null : current);
    }, 4000);
  };

  const simulateIncomingMMS = async () => {
    if (!isAutoSaveEnabled || !user) return;
    setIsProcessing(true);
    setCloudStatus('syncing');
    
    // Simulate real Gemini analysis
    const msg = "Check out these receipts from the store";
    const suggestion = await suggestFolder("", msg);
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const type = 'image';
    const newAttachment: Attachment = {
      id: Math.random().toString(36).substr(2, 9),
      url: `https://picsum.photos/seed/${Math.random()}/400/300`,
      type: type as 'image' | 'video',
      sender: `Firebase Cloud Node`,
      timestamp: new Date(),
      suggestedFolder: suggestion.folderName || activeFolder.name,
      status: 'saved',
      messageText: msg
    };

    setAttachments(prev => [newAttachment, ...prev]);
    updateFolderCount(targetFolderId);
    setIsProcessing(false);
    setCloudStatus('synced');
    triggerNotification(type, activeFolder.name);
  };

  const updateFolderCount = (folderId: string) => {
    setFolders(prev => prev.map(f => 
      f.id === folderId ? { ...f, count: f.count + 1 } : f
    ));
  };

  const handleCreateFolder = (): string | null => {
    const name = prompt("Enter new Google Cloud folder name:");
    if (name && name.trim()) {
      const trimmedName = name.trim();
      const newFolder: Folder = {
        id: Math.random().toString(36).substr(2, 9),
        name: trimmedName,
        count: 0
      };
      setFolders(prev => [...prev, newFolder]);
      setTargetFolderId(newFolder.id);
      return newFolder.id;
    }
    return null;
  };

  const handleGoogleLogin = () => {
    setCloudStatus('syncing');
    setTimeout(() => {
      setUser({
        name: "Developer Admin",
        email: "admin@cloud.google.com",
        photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
      });
      setCloudStatus('synced');
      setShowSplash(false);
    }, 1200);
  };

  const setAsDefault = (id: string) => {
    setTargetFolderId(id);
  };

  if (showSplash || !user) {
    return (
      <div className="fixed inset-0 bg-slate-900 z-[200] flex flex-col items-center justify-center p-6 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute top-[10%] left-[20%] w-64 h-64 bg-blue-500 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[20%] right-[10%] w-96 h-96 bg-red-500 rounded-full blur-[120px]"></div>
        </div>

        <div className="relative z-10 w-full max-w-md flex flex-col items-center">
          <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center shadow-2xl mb-8 transform hover:scale-105 transition-transform duration-500">
            <div className="grid grid-cols-2 gap-1 p-4">
              <div className="w-4 h-4 bg-[#4285F4] rounded-sm"></div>
              <div className="w-4 h-4 bg-[#EA4335] rounded-sm"></div>
              <div className="w-4 h-4 bg-[#FBBC05] rounded-sm"></div>
              <div className="w-4 h-4 bg-[#34A853] rounded-sm"></div>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white tracking-tight mb-2 text-center">
            MediaAutoSave <span className="text-blue-400">Pro</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium mb-12 uppercase tracking-widest">Enterprise Edition</p>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] mb-12 w-full shadow-2xl">
            <div className="flex items-center gap-4 mb-6">
               <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                  <Cloud size={20} />
               </div>
               <h3 className="text-white font-bold text-lg">Cloud Sync Enabled</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mb-8">
              {APP_DESCRIPTION}
            </p>
            
            <button 
              onClick={handleGoogleLogin}
              disabled={cloudStatus === 'syncing'}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-4 transition-all active:scale-95 shadow-xl shadow-white/5"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
              {cloudStatus === 'syncing' ? 'Authenticating...' : 'Sign in with Google'}
            </button>
          </div>
          
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.4em]">Powered by Google Cloud Vertex AI</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col md:flex-row relative overflow-hidden text-slate-800">
      {/* Notification */}
      <div className={`fixed top-4 left-0 right-0 z-[100] flex justify-center px-4 transition-all duration-500 transform ${notification ? 'translate-y-0 opacity-100' : '-translate-y-24 opacity-0 pointer-events-none'}`}>
        <div className="bg-white/95 backdrop-blur-xl border border-slate-200 shadow-2xl rounded-3xl w-full max-w-sm p-4 flex items-center gap-4 border-l-4 border-l-blue-500">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 bg-blue-50 text-blue-600`}>
            {notification?.type === 'video' ? <FileDown size={24} /> : <ImageIcon size={24} />}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-0.5">{notification?.title}</h4>
            <p className="text-sm font-bold text-slate-800 truncate">{notification?.message}</p>
          </div>
          <button onClick={() => setNotification(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white border-r border-slate-200 h-screen sticky top-0">
        <div className="p-8 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Cloud size={24} />
            </div>
            <h1 className="font-bold text-xl tracking-tight">MediaAutoSave</h1>
          </div>
          
          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <img src={user.photo} className="w-10 h-10 rounded-full border-2 border-white shadow-sm" alt="User" />
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{user.name}</p>
              <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-6 space-y-2">
          <button onClick={() => setActiveTab('settings')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 font-medium'}`}>
            <Settings size={20} />
            <span className="text-sm font-bold">App Setup</span>
          </button>
          <button onClick={() => setActiveTab('incoming')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'incoming' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 font-medium'}`}>
            <Bell size={20} />
            <span className="text-sm font-bold">Saved Items</span>
          </button>
          <button onClick={() => setActiveTab('folders')} className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all ${activeTab === 'folders' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-50 font-medium'}`}>
            <ImageIcon size={20} />
            <span className="text-sm font-bold">Gallery Folders</span>
          </button>
        </nav>

        <div className="p-6 mt-auto">
          <div className="bg-slate-900 rounded-[2rem] p-6 text-white relative overflow-hidden group">
            <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2">
                  <Activity size={14} className="text-emerald-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Cloud Status</span>
               </div>
               <div className={`w-2 h-2 rounded-full ${cloudStatus === 'synced' ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-amber-500 animate-pulse'}`}></div>
            </div>
            <div className="space-y-4">
               <div className="flex items-center justify-between">
                  <p className="text-[10px] text-slate-400">Storage Used</p>
                  <p className="text-[10px] font-bold">4.2 GB / 15 GB</p>
               </div>
               <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="w-[30%] h-full bg-blue-500"></div>
               </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto pb-24 md:pb-0">
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10 p-6 md:px-12 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold tracking-tight">
              {activeTab === 'incoming' && 'Cloud Feed'}
              {activeTab === 'folders' && 'Storage Folders'}
              {activeTab === 'settings' && 'Production Setup'}
            </h2>
            {cloudStatus === 'syncing' && <span className="bg-blue-100 text-blue-600 text-[10px] px-2 py-1 rounded-lg font-bold animate-pulse">SYNCING</span>}
          </div>
          <div className="flex items-center gap-4">
             <button 
              onClick={simulateIncomingMMS}
              disabled={isProcessing || !isAutoSaveEnabled}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-3 transition-all shadow-xl shadow-blue-200 active:scale-95"
            >
              <FileDown size={18} />
              {isProcessing ? 'Processing AI...' : 'Test Sync'}
            </button>
          </div>
        </header>

        <div className="p-6 md:p-12">
          {activeTab === 'incoming' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {attachments.map((item) => (
                <div key={item.id} className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group">
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img src={item.url} alt="Attachment" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="px-3 py-1.5 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg">
                        <CloudCheck size={12} /> Cloud Saved
                      </span>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                      <p className="text-xs font-bold text-slate-900 truncate">{item.sender}</p>
                      <p className="text-[10px] text-slate-400 font-bold">{item.timestamp.toLocaleDateString()}</p>
                    </div>
                    <p className="text-sm text-slate-500 italic mb-6 line-clamp-2">"{item.messageText}"</p>
                    <div className="flex items-center gap-3 p-3 bg-blue-50/50 rounded-2xl border border-blue-100/20">
                      <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600">
                         <Target size={14} />
                      </div>
                      <p className="text-[11px] font-bold text-blue-600 truncate">{item.suggestedFolder}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'folders' && (
            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-blue-600/10 text-blue-600 rounded-2xl flex items-center justify-center">
                      <Database size={24} />
                   </div>
                   <div>
                      <h3 className="text-xl font-bold tracking-tight">Cloud Database</h3>
                      <p className="text-sm text-slate-400 font-medium">Synced destinations across your account.</p>
                   </div>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Filter folders..." 
                      value={folderSearchQuery}
                      onChange={(e) => setFolderSearchQuery(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    />
                  </div>
                  <button onClick={handleCreateFolder} className="w-full sm:w-auto bg-slate-900 text-white px-8 py-3.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-slate-800 transition-all">
                    <FolderPlus size={18} /> New Cloud Folder
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {filteredAndSortedFolders.map((folder) => (
                  <div 
                    key={folder.id} 
                    onClick={() => setAsDefault(folder.id)}
                    className={`bg-white p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center text-center cursor-pointer relative ${targetFolderId === folder.id ? 'border-blue-600 ring-8 ring-blue-50 shadow-xl' : 'border-slate-50 hover:border-slate-200 shadow-sm'}`}
                  >
                    <div className={`w-20 h-20 rounded-[1.75rem] flex items-center justify-center mb-6 transition-all ${targetFolderId === folder.id ? 'bg-blue-600 text-white shadow-xl shadow-blue-200' : 'bg-slate-50 text-slate-300'}`}>
                      {targetFolderId === folder.id ? <CheckCircle2 size={32} /> : <ImageIcon size={32} />}
                    </div>
                    <h4 className="font-bold text-slate-800 text-sm truncate w-full mb-1">{folder.name}</h4>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{folder.count} Files</p>
                    {targetFolderId === folder.id && (
                      <div className="mt-6 bg-blue-50 px-4 py-1.5 rounded-full border border-blue-100">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-600">Active Sync</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-4xl space-y-8">
              <div className="bg-white rounded-[3rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-10 space-y-12">
                  <section>
                    <h3 className="text-lg font-bold text-slate-900 mb-8 flex items-center gap-3">
                       <ShieldCheck className="text-blue-600" size={24} />
                       Enterprise Governance
                    </h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100 shadow-sm">
                            <Cloud size={28} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">Cloud Automation (Production)</p>
                            <p className="text-xs text-slate-400 font-medium">Intercept and mirror all MMS to Firestore</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer group">
                          <input type="checkbox" className="sr-only peer" checked={isAutoSaveEnabled} onChange={() => setIsAutoSaveEnabled(!isAutoSaveEnabled)} />
                          <div className="w-14 h-8 bg-slate-200 rounded-full peer peer-checked:after:translate-x-6 peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100 shadow-sm">
                            <Bell size={28} />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">Status Sync Notifications</p>
                            <p className="text-xs text-slate-400 font-medium">Standard Android status bar alerts</p>
                          </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer group">
                          <input type="checkbox" className="sr-only peer" checked={isNotificationsEnabled} onChange={() => setIsNotificationsEnabled(!isNotificationsEnabled)} />
                          <div className="w-14 h-8 bg-slate-200 rounded-full peer peer-checked:after:translate-x-6 peer-checked:bg-blue-600 after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all shadow-inner"></div>
                        </label>
                      </div>
                    </div>
                  </section>

                  <section className="bg-slate-900 rounded-[2.5rem] p-10 text-white relative overflow-hidden">
                    <div className="relative z-10">
                      <h4 className="text-xl font-bold mb-6 flex items-center gap-3">
                         <HardDrive className="text-blue-400" size={24} />
                         Deployment Status
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
                         <div className="space-y-2">
                            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Database</p>
                            <p className="text-lg font-bold">Firestore (Standard)</p>
                         </div>
                         <div className="space-y-2">
                            <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Compute</p>
                            <p className="text-lg font-bold">Cloud Functions 2nd Gen</p>
                         </div>
                      </div>
                      <p className="text-sm text-slate-400 font-medium mb-8 max-w-lg leading-relaxed">
                        Currently running Gemini 3 Flash Preview for metadata analysis. All media bytes are processed within the Google Cloud security perimeter.
                      </p>
                      <button onClick={() => window.location.reload()} className="flex items-center gap-3 text-red-400 font-bold text-sm hover:text-red-300 transition-colors">
                         <LogOut size={18} /> Sign out of Google Account
                      </button>
                    </div>
                    <div className="absolute top-0 right-0 p-8">
                       <div className="w-32 h-32 bg-blue-500/10 rounded-full blur-3xl"></div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-100 px-10 py-5 flex justify-between items-center z-50 shadow-2xl">
        <button onClick={() => setActiveTab('settings')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'settings' ? 'text-blue-600' : 'text-slate-300'}`}>
          <Settings size={22} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Setup</span>
        </button>
        <button onClick={() => setActiveTab('incoming')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'incoming' ? 'text-blue-600' : 'text-slate-300'}`}>
          <Clock size={22} strokeWidth={activeTab === 'incoming' ? 2.5 : 2} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Feed</span>
        </button>
        <button onClick={() => setActiveTab('folders')} className={`flex flex-col items-center gap-1.5 transition-all ${activeTab === 'folders' ? 'text-blue-600' : 'text-slate-300'}`}>
          <ImageIcon size={22} strokeWidth={activeTab === 'folders' ? 2.5 : 2} />
          <span className="text-[9px] font-bold uppercase tracking-widest">Folders</span>
        </button>
      </nav>
    </div>
  );
}
