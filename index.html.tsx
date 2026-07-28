import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, Users, Settings, Plus, X, AlignLeft, 
  Layout, Image as ImageIcon, Send, MessageCircle, BarChart2, 
  Trash2, Edit2, LogOut, CheckCircle, Clock, Video, Sparkles,
  Search, Filter, ChevronLeft, ChevronRight, Share2, Facebook, 
  Instagram, Linkedin, Twitter, Eye, MessageSquare, Heart, Bookmark,
  TrendingUp, Download, RefreshCw, Hash, Lightbulb, Activity,
  Briefcase, Save, User as UserIcon, Shield, Upload, AlertCircle, Copy, Camera, Key
} from 'lucide-react';

export default function App() {
  // --- STATI: AUTENTICAZIONE E UTENTI ---
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); 
  const [authForm, setAuthForm] = useState({ name: '', email: 'francesco.tosto.cb@gmail.com', password: '' });
  const [loginMessage, setLoginMessage] = useState(null);

  const [usersDb, setUsersDb] = useState([
    { id: 1, name: 'Francesco Tosto', email: 'francesco.tosto.cb@gmail.com', role: 'admin', status: 'active', linkedClientId: null, avatar: null },
    { id: 2, name: 'Team Member', email: 'team@agency.com', role: 'team', status: 'active', linkedClientId: null, avatar: null },
    { id: 3, name: 'Cliente Test', email: 'cliente@test.com', role: 'client', status: 'active', linkedClientId: 1, avatar: null }
  ]);

  // --- STATI: DATI PRINCIPALI ---
  const [clients, setClients] = useState([
    { id: 1, name: 'Ristorante La Pinta', platforms: ['facebook', 'instagram'], active: true, tone: 'Accogliente, Informale, Goloso' },
    { id: 2, name: 'Studio Legale Rossi', platforms: ['linkedin'], active: true, tone: 'Professionale, Autorevole, Chiaro' }
  ]);

  const [posts, setPosts] = useState([
    { id: 1, clientId: 1, date: '2026-07-28', time: '12:00', platforms: ['facebook', 'instagram'], status: 'scheduled', title: 'Nuovo Menu Estivo', content: 'Venite a provare le nostre novità! 🍝☀️', clientFeedback: '' },
    { id: 2, clientId: 2, date: '2026-07-29', time: '09:00', platforms: ['linkedin'], status: 'needs_revision', title: 'Riforma Fiscale 2026', content: 'Le novità della riforma.', clientFeedback: 'Potete rendere il testo meno tecnico e più accessibile?' },
    { id: 3, clientId: 1, date: '2026-07-30', time: '19:30', platforms: ['instagram'], status: 'in_review', title: 'Foto Serata a Tema', content: 'Che serata fantastica! 🍷', clientFeedback: '' },
    { id: 4, clientId: 2, date: '2026-07-25', time: '10:00', platforms: ['linkedin'], status: 'published', title: 'Articolo Pubblicato', content: 'Il nostro nuovo articolo è online.', clientFeedback: '' },
  ]);

  // --- STATI: INTERFACCIA E NAVIGAZIONE ---
  const [activeView, setActiveView] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [hideApprovedBadge, setHideApprovedBadge] = useState(false);
  
  // Stati per il Profilo
  const [profileMessage, setProfileMessage] = useState(null);
  const [profileForm, setProfileForm] = useState({ name: '', password: '', avatar: null });

  // --- STATI: CALENDARIO E FILTRI ---
  const [calendarMonth, setCalendarMonth] = useState(new Date(2026, 6, 1));
  const [selectedCalendarDate, setSelectedCalendarDate] = useState('2026-07-28');
  const [revisionsFilterClient, setRevisionsFilterClient] = useState('all');
  const [approvedFilterClient, setApprovedFilterClient] = useState('all');
  const [archiveFilterClient, setArchiveFilterClient] = useState('all');

  // --- STATI: CASSETTO POST E MODALI ---
  const [isPostDrawerOpen, setIsPostDrawerOpen] = useState(false);
  const [postForm, setPostForm] = useState({ id: null, clientId: '', date: '', time: '', platforms: [], status: 'draft', title: '', content: '', clientFeedback: '' });
  
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const [clientForm, setClientForm] = useState({ id: null, name: '', platforms: [], active: true, tone: '' });

  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', text: '', action: null });

  const [aiForm, setAiForm] = useState({ prompt: '', clientId: '' });
  const [aiResult, setAiResult] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [activeAiTab, setActiveAiTab] = useState('copy');

  // --- STATI: FLOATING CHAT AI ---
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [floatingChatInput, setFloatingChatInput] = useState('');
  const [floatingChatMessages, setFloatingChatMessages] = useState([
      { role: 'ai', text: 'Ciao! Sono il tuo assistente virtuale AI. Come posso aiutarti oggi con la gestione dei social?' }
  ]);
  const [isFloatingChatLoading, setIsFloatingChatLoading] = useState(false);

  // --- VARIABILI COMPUTATE ---
  const isTeam = currentUser && ['admin', 'team'].includes(currentUser.role);
  const isAdmin = currentUser && currentUser.role === 'admin';
  const isClient = currentUser && currentUser.role === 'client';
  
  const visiblePosts = isClient ? posts.filter(p => p.clientId === currentUser.linkedClientId) : posts;
  const postsNeedsRevision = visiblePosts.filter(p => p.status === 'needs_revision');
  const postsScheduled = visiblePosts.filter(p => p.status === 'scheduled');
  const postsInReview = visiblePosts.filter(p => p.status === 'in_review');
  const postsPublished = visiblePosts.filter(p => p.status === 'published');
  
  const unreadApprovedCount = hideApprovedBadge ? 0 : postsScheduled.length;
  const revisionCount = postsNeedsRevision.length;

  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const startDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();
  const adjustedStartDay = startDay === 0 ? 6 : startDay - 1;

  // --- FUNZIONI DI GESTIONE AUTENTICAZIONE ---
  const handleAuth = (e) => {
    e.preventDefault();
    if (authMode === 'login') {
      const user = usersDb.find(u => u.email === authForm.email);
      if (user) {
        if (user.status === 'active') {
          setCurrentUser(user);
          setProfileForm({ name: user.name, password: '', avatar: user.avatar });
          setLoginMessage(null);
        } else {
          setLoginMessage({ type: 'error', text: 'Account in attesa di approvazione.' });
        }
      } else {
        setLoginMessage({ type: 'error', text: 'Email non trovata.' });
      }
    } else {
      if (usersDb.some(u => u.email === authForm.email)) {
         setLoginMessage({ type: 'error', text: 'Email già registrata.' });
         return;
      }
      const newUser = { id: Date.now(), name: authForm.name, email: authForm.email, role: 'client', status: 'pending', linkedClientId: null, avatar: null };
      setUsersDb([...usersDb, newUser]);
      setAuthMode('login');
      setLoginMessage({ type: 'success', text: 'Registrazione completata. Attendi approvazione.' });
    }
  };

  const handleLogout = () => setCurrentUser(null);

  // --- FUNZIONI POST ---
  const openPostDrawer = (post = null, specificDate = null) => {
    if (post) {
      setPostForm({ ...post });
    } else {
      setPostForm({ 
         id: null, 
         clientId: isClient ? currentUser.linkedClientId : (clients[0]?.id || ''), 
         date: specificDate || selectedCalendarDate || new Date().toISOString().split('T')[0], 
         time: '12:00', 
         platforms: [], 
         status: 'draft', 
         title: '', 
         content: '', 
         clientFeedback: '',
         media: null,
         mediaType: null
      });
    }
    setIsPostDrawerOpen(true);
  };

  const requestConfirm = (title, text, action) => {
      setConfirmDialog({ isOpen: true, title, text, action });
  };

  const executeConfirm = () => {
      if(confirmDialog.action) confirmDialog.action();
      setConfirmDialog({ isOpen: false, title: '', text: '', action: null });
  };

  const handleSavePost = (e) => {
    if (e) e.preventDefault();
    let finalStatus = postForm.status;
    let finalFeedback = postForm.clientFeedback;

    if (!isClient && postForm.status === 'needs_revision') {
      finalStatus = 'in_review';
      finalFeedback = '';
    }

    const postToSave = { ...postForm, status: finalStatus, clientFeedback: finalFeedback };

    if (postForm.id) {
      setPosts(posts.map(p => p.id === postForm.id ? postToSave : p));
    } else {
      setPosts([...posts, { ...postToSave, id: Date.now() }]);
    }
    setIsPostDrawerOpen(false);
  };

  const handleDeletePost = (id) => {
    requestConfirm(
      "Elimina Definitivamente", 
      "Sei sicuro di voler eliminare questo post? Questa azione è irreversibile e il contenuto andrà perso.", 
      () => {
        setPosts(posts.filter(p => p.id !== id));
        setIsPostDrawerOpen(false);
      }
    );
  };

  // --- FUNZIONI STRUMENTI (AI, Profilo, CRM) ---
  const handleAiToolSubmit = () => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      let result = '';
      const client = clients.find(c => c.id.toString() === aiForm.clientId.toString());
      const toneStr = client && client.tone ? `\n(Tone of Voice da usare: ${client.tone})` : '';
      const inputStr = aiForm.prompt ? `"${aiForm.prompt}"` : 'argomento generale';

      if (activeAiTab === 'copy') {
         result = `Ecco un copy generato dall'AI basato su ${inputStr}:${toneStr}\n\n🚀 Scopri la vera potenza della comunicazione digitale!\nGrazie al nostro nuovo approccio, i tuoi contenuti raggiungeranno il pubblico giusto al momento giusto.\n\nContattaci per una consulenza! 👇\n\n#socialmedia #marketing #business #growth #strategy`;
      } else if (activeAiTab === 'hashtag') {
         result = `I migliori hashtag generati per ${inputStr}:\n\n#digitalmarketing #socialmediamarketing #marketingtips #businessgrowth #branding #marketingstrategy #contentcreator #socialmediaagency`;
      } else if (activeAiTab === 'idee') {
         result = `Idee creative generate per ${inputStr}:\n\n1. Carousel: 5 errori comuni nel tuo settore e come evitarli.\n2. Reel: Un tour veloce del dietro le quinte aziendale.\n3. Sondaggio nelle Storie: Chiedi alla community quale prodotto preferiscono.\n4. Post Testuale: Racconta la storia di come è nata l'azienda.`;
      } else if (activeAiTab === 'rewrite') {
         result = `Testo rielaborato dall'AI:\n\nLa comunicazione efficace rappresenta il pilastro fondamentale per il successo di qualsiasi azienda moderna. Affidati ai nostri esperti per far emergere in modo autentico e professionale la voce del tuo brand online.`;
      } else if (activeAiTab === 'chat') {
         result = `🤖 Chat AI Social Manager:\n\nHo analizzato il tuo input: ${inputStr}.\nSono qui per assisterti nella creazione della tua strategia digitale. Vuoi che approfondiamo il discorso o preferisci che scriva un copy diretto basato su questa idea? Fammi sapere!`;
      }
      setAiResult(result);
      setIsGeneratingAi(false);
    }, 1500);
  };

  const handleSendFloatingChat = (e) => {
    e.preventDefault();
    if (!floatingChatInput.trim()) return;

    const userText = floatingChatInput.trim();
    setFloatingChatMessages(prev => [...prev, { role: 'user', text: userText }]);
    setFloatingChatInput('');
    setIsFloatingChatLoading(true);

    setTimeout(() => {
        const response = `Ho elaborato la tua richiesta: "${userText}". Come Assistente AI, sono qui per velocizzare il tuo lavoro e trovare le idee giuste per i tuoi clienti! C'è altro che desideri approfondire o un copy specifico che vuoi che io scriva?`;
        setFloatingChatMessages(prev => [...prev, { role: 'ai', text: response }]);
        setIsFloatingChatLoading(false);
    }, 1500);
  };

  const handleProfileSave = () => {
    // Aggiorna currentUser
    const updatedUser = { ...currentUser, name: profileForm.name, avatar: profileForm.avatar };
    setCurrentUser(updatedUser);
    
    // Aggiorna nel database
    setUsersDb(usersDb.map(u => u.id === currentUser.id ? updatedUser : u));
    
    setProfileMessage("Profilo aggiornato con successo!");
    setTimeout(() => setProfileMessage(null), 3000);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setProfileForm({ ...profileForm, avatar: imageUrl });
    }
  };

  const openClientModal = (client = null) => {
    if (client) setClientForm({ ...client });
    else setClientForm({ id: null, name: '', platforms: [], active: true, tone: '' });
    setIsClientModalOpen(true);
  };

  const saveClient = () => {
    if (clientForm.id) setClients(clients.map(c => c.id === clientForm.id ? clientForm : c));
    else setClients([...clients, { ...clientForm, id: Date.now() }]);
    setIsClientModalOpen(false);
  };

  const deleteClient = (id) => {
    requestConfirm(
      "Elimina Cliente",
      "Vuoi davvero eliminare questo cliente? Tutti i dati associati potrebbero essere persi.",
      () => {
        setClients(clients.filter(c => c.id !== id));
      }
    );
  };

  const togglePlatform = (formState, setFormState, plat) => {
    setFormState(prev => ({
      ...prev,
      platforms: prev.platforms.includes(plat) ? prev.platforms.filter(p => p !== plat) : [...prev.platforms, plat]
    }));
  };

  const PlatformIcon = ({ name }) => {
    switch(name) {
      case 'facebook': return <Facebook className="w-4 h-4 text-blue-600" />;
      case 'instagram': return <Instagram className="w-4 h-4 text-pink-600" />;
      case 'linkedin': return <Linkedin className="w-4 h-4 text-blue-700" />;
      case 'twitter': return <Twitter className="w-4 h-4 text-sky-500" />;
      default: return <Share2 className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'published': return 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700';
      case 'scheduled': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800';
      case 'needs_revision': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800';
      case 'in_review': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800';
      default: return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  // --- SCHERMATA LOGIN ---
  if (!currentUser) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 ${isDarkMode ? 'dark bg-[#0d1117]' : 'bg-slate-50'}`}>
        <div className="w-full max-w-md bg-white dark:bg-[#161b22] p-8 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-tr from-[#ff7b72] to-[#f0883e] rounded-2xl flex items-center justify-center shadow-lg">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-center text-slate-900 dark:text-white mb-2">AI Social Manager</h1>
          <p className="text-center text-slate-500 mb-8">Accedi o registrati per continuare</p>

          <div className="flex bg-slate-100 dark:bg-[#0d1117] p-1 rounded-xl mb-6">
             <button onClick={() => setAuthMode('login')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${authMode === 'login' ? 'bg-white dark:bg-[#161b22] shadow-sm text-[#ff7b72]' : 'text-slate-500 dark:text-slate-400'}`}>Accedi</button>
             <button onClick={() => setAuthMode('register')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-colors ${authMode === 'register' ? 'bg-white dark:bg-[#161b22] shadow-sm text-[#ff7b72]' : 'text-slate-500 dark:text-slate-400'}`}>Registrati</button>
          </div>

          {loginMessage && (
             <div className={`p-4 rounded-xl mb-6 text-sm font-bold ${loginMessage.type === 'error' ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                {loginMessage.text}
             </div>
          )}

          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'register' && (
               <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Nome Completo</label>
                  <input type="text" required value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#ff7b72] outline-none" placeholder="Il tuo nome" />
               </div>
            )}
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input type="email" required value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#ff7b72] outline-none" placeholder="nome@agenzia.com" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1">Password</label>
              <input type="password" required value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white focus:ring-2 focus:ring-[#ff7b72] outline-none" placeholder="••••••••" />
            </div>
            <button type="submit" className="w-full py-3.5 bg-gradient-to-r from-[#ff7b72] to-[#f0883e] text-white font-bold rounded-xl shadow-lg hover:shadow-xl transition-all">
              {authMode === 'login' ? 'Entra nel pannello' : 'Crea Account'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark bg-[#0d1117]' : 'bg-slate-50'}`}>
      <div className="flex h-screen overflow-hidden">
        
        {/* SIDEBAR */}
        <div className={`${isSidebarOpen ? 'w-64' : 'w-20'} flex-shrink-0 bg-white dark:bg-[#161b22] border-r border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-300 z-10 relative shadow-sm`}>
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
            {isSidebarOpen ? (
              <div className="flex items-center gap-3 font-black text-xl text-slate-900 dark:text-white tracking-tight">
                <div className="w-8 h-8 bg-gradient-to-tr from-[#ff7b72] to-[#f0883e] rounded-lg flex items-center justify-center shadow-md">
                   <Sparkles className="w-5 h-5 text-white" />
                </div>
                Pro AI
              </div>
            ) : (
              <div className="w-8 h-8 bg-gradient-to-tr from-[#ff7b72] to-[#f0883e] rounded-lg flex items-center justify-center shadow-md mx-auto">
                 <Sparkles className="w-5 h-5 text-white" />
              </div>
            )}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500 hidden md:block">
               {isSidebarOpen ? <X className="w-5 h-5" /> : <AlignLeft className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto py-6 px-3 space-y-1.5 custom-scrollbar">
            
            <button onClick={() => setActiveView('dashboard')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'dashboard' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
               <Layout className="w-5 h-5" /> {isSidebarOpen && <span>Dashboard</span>}
            </button>
            
            <div className="pt-4 pb-2"><p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">{isSidebarOpen && 'Flusso Lavoro'}</p></div>
            
            <button onClick={() => setActiveView('calendar')} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeView === 'calendar' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
              <div className="flex items-center gap-3"><CalendarIcon className="w-5 h-5" /> {isSidebarOpen && <span>Calendario</span>}</div>
            </button>

            {isTeam && (
              <>
                <button onClick={() => setActiveView('revisions')} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeView === 'revisions' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
                  <div className="flex items-center gap-3">
                     <AlertCircle className={`w-5 h-5 ${revisionCount > 0 ? 'text-red-500' : ''}`} /> {isSidebarOpen && <span>Richieste Modifiche</span>}
                  </div>
                  {isSidebarOpen && revisionCount > 0 && <span className="bg-red-500 text-white py-0.5 px-2 rounded-md text-xs font-bold">{revisionCount}</span>}
                </button>
                <button onClick={() => setActiveView('approved')} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeView === 'approved' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
                  <div className="flex items-center gap-3">
                     <CheckCircle className={`w-5 h-5 ${unreadApprovedCount > 0 ? 'text-green-500' : ''}`} /> {isSidebarOpen && <span>Contenuti Approvati</span>}
                  </div>
                  {isSidebarOpen && unreadApprovedCount > 0 && <span className="bg-green-500 text-white py-0.5 px-2 rounded-md text-xs font-bold">{unreadApprovedCount}</span>}
                </button>
              </>
            )}

            <button onClick={() => setActiveView('archive')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'archive' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
              <Bookmark className="w-5 h-5" /> {isSidebarOpen && <span>Archivio Post</span>}
            </button>

            {isTeam && (
              <>
                <div className="pt-4 pb-2"><p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider">{isSidebarOpen && 'Strumenti'}</p></div>
                <button onClick={() => setActiveView('crm')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'crm' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
                  <Briefcase className="w-5 h-5" /> {isSidebarOpen && <span>CRM Clienti</span>}
                </button>
                <button onClick={() => setActiveView('ai')} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all ${activeView === 'ai' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
                  <div className="flex items-center gap-3">
                     <Sparkles className="w-5 h-5 text-[#ff7b72]" /> {isSidebarOpen && <span className="font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#ff7b72] to-[#f0883e]">Assistente AI</span>}
                  </div>
                </button>
                {isAdmin && (
                  <button onClick={() => setActiveView('users')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'users' ? 'bg-[#ff7b72]/10 text-[#ff7b72] font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
                    <Users className="w-5 h-5" /> {isSidebarOpen && <span>Gestione Utenti</span>}
                  </button>
                )}
              </>
            )}
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <button onClick={() => setActiveView('profile')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${activeView === 'profile' ? 'bg-slate-100 dark:bg-[#21262d] text-slate-900 dark:text-white font-bold' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#21262d] font-semibold'}`}>
              {currentUser.avatar ? (
                <img src={currentUser.avatar} alt="Avatar" className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <UserIcon className="w-5 h-5" />
              )}
              {isSidebarOpen && <span>Profilo</span>}
            </button>
            <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all font-semibold">
              <LogOut className="w-5 h-5" /> {isSidebarOpen && <span>Esci</span>}
            </button>
          </div>
        </div>

        {/* MAIN CONTENT AREA */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden">
          
          <header className="h-20 bg-white/80 dark:bg-[#161b22]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8 z-10">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
               {activeView.replace('_', ' ')}
            </h1>
            <div className="flex items-center gap-4">
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                 {isDarkMode ? <Lightbulb className="w-5 h-5"/> : <Activity className="w-5 h-5"/>}
              </button>
              {isTeam && (
                <button onClick={() => openPostDrawer()} className="flex items-center gap-2 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-5 py-2.5 rounded-xl font-bold hover:shadow-lg transition-all">
                  <Plus className="w-5 h-5" /> <span className="hidden md:inline">Nuovo Post</span>
                </button>
              )}
            </div>
          </header>

          <main className="flex-1 overflow-y-auto p-6 md:p-8 custom-scrollbar relative">
            
            {/* DASHBOARD (GLOBALE) */}
            {}
            {activeView === 'dashboard' && (
               <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
                  <div className="mb-4">
                    <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Benvenuto, {currentUser.name}!</h2>
                    <p className="text-slate-500 dark:text-slate-400">Ecco il riepilogo delle tue attività.</p>
                  </div>
                  
                  {isTeam ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 mb-4"><Briefcase className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{clients.length}</p><p className="text-slate-500 font-bold text-sm">Clienti Attivi nel CRM</p></div>
                       </div>
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 mb-4"><Bookmark className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{posts.length}</p><p className="text-slate-500 font-bold text-sm">Post Totali Creati</p></div>
                       </div>
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 mb-4"><CheckCircle className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{postsScheduled.length}</p><p className="text-slate-500 font-bold text-sm">Contenuti Approvati</p></div>
                       </div>
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center text-red-600 mb-4"><AlertCircle className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{revisionCount}</p><p className="text-slate-500 font-bold text-sm">Richieste Modifiche</p></div>
                       </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 mb-4"><Bookmark className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{visiblePosts.length}</p><p className="text-slate-500 font-bold text-sm">I Tuoi Contenuti Totali</p></div>
                       </div>
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600 mb-4"><Clock className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{postsInReview.length}</p><p className="text-slate-500 font-bold text-sm">In Attesa di tua Approvazione</p></div>
                       </div>
                       <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center text-green-600 mb-4"><CheckCircle className="w-6 h-6"/></div>
                          <div><p className="text-3xl font-black text-slate-900 dark:text-white mb-1">{postsScheduled.length}</p><p className="text-slate-500 font-bold text-sm">Contenuti Approvati (Programmati)</p></div>
                       </div>
                    </div>
                  )}
               </div>
            )}

            {/* CALENDARIO */}
            {}
            {activeView === 'calendar' && (
              <div className="max-w-6xl mx-auto animate-fade-in flex flex-col lg:flex-row gap-8 h-full">
                <div className="flex-1 bg-white dark:bg-[#161b22] p-6 md:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
                   <div className="flex justify-between items-center mb-8">
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">{calendarMonth.toLocaleString('it-IT', { month: 'long', year: 'numeric' })}</h2>
                      <div className="flex gap-2">
                         <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"><ChevronLeft className="w-5 h-5"/></button>
                         <button onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))} className="p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"><ChevronRight className="w-5 h-5"/></button>
                      </div>
                   </div>
                   <div className="grid grid-cols-7 gap-2 text-center text-sm font-bold text-slate-400 mb-4">
                      <div>LUN</div><div>MAR</div><div>MER</div><div>GIO</div><div>VEN</div><div>SAB</div><div>DOM</div>
                   </div>
                   <div className="grid grid-cols-7 gap-2 flex-1 auto-rows-fr">
                      {Array.from({ length: adjustedStartDay }).map((_, i) => <div key={`empty-${i}`} className="p-3"></div>)}
                      {Array.from({ length: daysInMonth }).map((_, i) => {
                         const day = i + 1;
                         const dateStr = `${calendarMonth.getFullYear()}-${String(calendarMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                         const hasPosts = visiblePosts.some(p => p.date === dateStr);
                         const isSelected = selectedCalendarDate === dateStr;
                         
                         return (
                           <button 
                             key={day} onClick={() => setSelectedCalendarDate(dateStr)}
                             className={`rounded-2xl border transition-all text-sm font-bold flex flex-col items-center justify-center gap-1 ${isSelected ? 'border-[#ff7b72] bg-[#ff7b72] text-white shadow-md shadow-[#ff7b72]/20' : 'border-slate-100 dark:border-slate-800/50 bg-slate-50 dark:bg-[#0d1117] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'}`}
                           >
                             {day}
                             {hasPosts && <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-orange-500'}`}></div>}
                           </button>
                         );
                      })}
                   </div>
                </div>

                <div className="w-full lg:w-[400px] flex flex-col gap-4">
                   <div className="bg-white dark:bg-[#161b22] p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm h-full flex flex-col">
                      <div className="flex justify-between items-center mb-6">
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white">Agenda del {selectedCalendarDate.split('-').reverse().join('/')}</h3>
                         {isTeam && (
                           <button onClick={() => openPostDrawer(null, selectedCalendarDate)} className="p-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl hover:opacity-90 transition-opacity" title="Nuovo post in questa data"><Plus className="w-5 h-5"/></button>
                         )}
                      </div>
                      
                      <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar pr-2">
                         {visiblePosts.filter(p => p.date === selectedCalendarDate).length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-10 opacity-50">
                               <CalendarIcon className="w-10 h-10 mb-3 text-slate-400" />
                               <p className="text-slate-500 text-sm font-bold">Nessun post programmato<br/>in questa data.</p>
                            </div>
                         ) : (
                            visiblePosts.filter(p => p.date === selectedCalendarDate).map(post => (
                               <div key={post.id} onClick={() => openPostDrawer(post)} className="p-5 bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-2xl cursor-pointer hover:border-[#ff7b72] dark:hover:border-[#ff7b72] transition-colors group">
                                  <div className="flex justify-between items-start mb-3">
                                     <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${getStatusColor(post.status)}`}>
                                        {post.status === 'scheduled' ? 'Programmato' : post.status === 'in_review' ? 'In Approvazione' : post.status === 'needs_revision' ? 'Da Revisionare' : post.status === 'published' ? 'Pubblicato' : 'Bozza'}
                                     </span>
                                     <div className="flex items-center gap-1 text-slate-400 group-hover:text-[#ff7b72] transition-colors">
                                        <Clock className="w-3.5 h-3.5" /><span className="text-xs font-bold">{post.time}</span>
                                     </div>
                                  </div>
                                  <h4 className="font-bold text-base text-slate-900 dark:text-white mb-1 line-clamp-2">{post.title}</h4>
                                  <p className="text-sm font-bold text-slate-500 mb-4">{clients.find(c => c.id === post.clientId)?.name}</p>
                                  <div className="flex gap-1.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                                     {post.platforms.map(plat => (
                                        <span key={`plat-${plat}`} className="w-7 h-7 flex items-center justify-center rounded-lg bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-700 text-slate-500 shadow-sm"><PlatformIcon name={plat} /></span>
                                     ))}
                                  </div>
                               </div>
                            ))
                         )}
                      </div>
                   </div>
                </div>
              </div>
            )}

            {/* ARCHIVIO POST */}
            {}
            {activeView === 'archive' && (
               <div className="max-w-6xl mx-auto animate-fade-in">
                  <div className="flex justify-between items-end mb-8">
                     <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Archivio Post</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Tutti i contenuti creati. Clicca per visualizzare i dettagli.</p>
                     </div>
                     <select value={archiveFilterClient} onChange={e => setArchiveFilterClient(e.target.value)} className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none">
                        <option value="all">Tutti i contenuti</option>
                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {visiblePosts.filter(p => archiveFilterClient === 'all' || p.clientId.toString() === archiveFilterClient).map(post => (
                        <div key={post.id} onClick={() => openPostDrawer(post)} className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm cursor-pointer hover:border-[#ff7b72] transition-colors relative group">
                           <button onClick={(e) => { e.stopPropagation(); handleDeletePost(post.id); }} className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 bg-slate-50 dark:bg-slate-800 rounded-lg opacity-0 group-hover:opacity-100 transition-all z-10" title="Elimina definitivamente"><Trash2 className="w-4 h-4"/></button>
                           
                           <div className="flex justify-between items-start mb-4 pr-10">
                              <span className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${getStatusColor(post.status)}`}>{post.status === 'scheduled' ? 'Programmato' : post.status === 'in_review' ? 'In Approvazione' : post.status === 'needs_revision' ? 'Da Revisionare' : post.status === 'published' ? 'Pubblicato' : 'Bozza'}</span>
                           </div>
                           <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1 line-clamp-1">{post.title}</h3>
                           <p className="text-sm font-bold text-slate-500 mb-4">{clients.find(c => c.id === post.clientId)?.name}</p>
                           <div className="flex gap-1 text-slate-400 text-xs font-bold items-center mb-4"><Clock className="w-3.5 h-3.5"/> {post.date} - {post.time}</div>
                           
                           <div className="flex gap-1.5 mb-4">
                              {post.platforms.map(plat => <span key={`plat-${plat}`} className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 border border-slate-100 dark:border-slate-700"><PlatformIcon name={plat}/></span>)}
                           </div>
                           <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 bg-slate-50 dark:bg-[#0d1117] p-3 rounded-xl border border-slate-100 dark:border-slate-800">{post.content}</p>
                        </div>
                     ))}
                     {visiblePosts.length === 0 && <div className="col-span-full text-center py-20 text-slate-500 font-bold">Nessun post trovato nell'archivio.</div>}
                  </div>
               </div>
            )}

            {/* RICHIESTE MODIFICHE */}
            {}
            {activeView === 'revisions' && isTeam && (
               <div className="max-w-6xl mx-auto animate-fade-in">
                  <div className="flex justify-between items-end mb-8">
                     <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Richieste Modifiche</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Post respinti dai clienti che necessitano del tuo intervento.</p>
                     </div>
                     <select value={revisionsFilterClient} onChange={e => setRevisionsFilterClient(e.target.value)} className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none">
                        <option value="all">Tutti i clienti</option>
                        {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {postsNeedsRevision.filter(p => revisionsFilterClient === 'all' || p.clientId.toString() === revisionsFilterClient).map(post => (
                        <div key={post.id} onClick={() => openPostDrawer(post)} className="bg-white dark:bg-[#161b22] border-2 border-red-200 dark:border-red-900/50 rounded-3xl p-6 shadow-sm flex flex-col cursor-pointer hover:border-red-300 dark:hover:border-red-800 transition-colors">
                           <div className="flex justify-between items-start mb-4">
                              <span className="bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5"/> Da Revisionare</span>
                              <div className="flex gap-1">{post.platforms.map(plat => <span key={`plat-${plat}`} className="w-6 h-6 flex items-center justify-center rounded-md bg-slate-50 dark:bg-slate-800 text-slate-400"><PlatformIcon name={plat}/></span>)}</div>
                           </div>
                           <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1 line-clamp-1">{post.title}</h3>
                           <p className="text-sm font-bold text-slate-500 mb-4">{clients.find(c => c.id === post.clientId)?.name}</p>
                           <div className="bg-red-50 dark:bg-red-900/10 rounded-xl p-4 mb-6 flex-1 border border-red-100 dark:border-red-900/20">
                              <p className="text-xs font-bold text-red-800 dark:text-red-300 mb-2 uppercase tracking-wide flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5"/> Feedback del Cliente:</p>
                              <p className="text-sm text-red-900 dark:text-red-200 italic font-medium">{post.clientFeedback}</p>
                           </div>
                           <button className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl pointer-events-none flex items-center justify-center gap-2"><Edit2 className="w-4 h-4"/> Apri per Modificare</button>
                        </div>
                     ))}
                     {postsNeedsRevision.length === 0 && <div className="col-span-full text-center py-20 text-slate-500 font-bold">Nessuna richiesta di modifica in sospeso. Ottimo lavoro! 🎉</div>}
                  </div>
               </div>
            )}

            {/* CONTENUTI APPROVATI */}
            {}
            {activeView === 'approved' && isTeam && (
               <div className="max-w-6xl mx-auto animate-fade-in">
                  <div className="flex justify-between items-end mb-8">
                     <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Contenuti Approvati</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Post confermati dai clienti e pronti per la pubblicazione. Clicca per visualizzare.</p>
                     </div>
                     <div className="flex gap-3">
                        <button onClick={() => setHideApprovedBadge(true)} className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-sm">
                           <Eye className="w-4 h-4"/> Segna visualizzati
                        </button>
                        <select value={approvedFilterClient} onChange={e => setApprovedFilterClient(e.target.value)} className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 dark:text-white outline-none">
                           <option value="all">Tutti i clienti</option>
                           {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                     </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {postsScheduled.filter(p => approvedFilterClient === 'all' || p.clientId.toString() === approvedFilterClient).map(post => (
                        <div key={post.id} onClick={() => openPostDrawer(post)} className="bg-white dark:bg-[#161b22] border-2 border-green-200 dark:border-green-900/50 rounded-3xl p-6 shadow-sm cursor-pointer hover:border-green-400 transition-colors">
                           <div className="flex justify-between items-start mb-4">
                              <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5"/> Approvato</span>
                              <div className="flex gap-1 text-slate-400 text-xs font-bold items-center bg-slate-50 dark:bg-slate-800 px-2 py-1 rounded-lg"><Clock className="w-3.5 h-3.5"/> {post.date} - {post.time}</div>
                           </div>
                           <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1 line-clamp-1">{post.title}</h3>
                           <p className="text-sm font-bold text-slate-500 mb-4">{clients.find(c => c.id === post.clientId)?.name}</p>
                           <div className="flex gap-1.5 mb-4">
                              {post.platforms.map(plat => <span key={`plat-${plat}`} className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700"><PlatformIcon name={plat}/></span>)}
                           </div>
                           <p className="text-sm font-medium text-slate-600 dark:text-slate-400 line-clamp-3 bg-slate-50 dark:bg-[#0d1117] p-4 rounded-xl border border-slate-100 dark:border-slate-800">{post.content}</p>
                        </div>
                     ))}
                     {postsScheduled.length === 0 && <div className="col-span-full text-center py-20 text-slate-500 font-bold">Nessun contenuto in attesa di pubblicazione.</div>}
                  </div>
               </div>
            )}

            {/* CRM CLIENTI */}
            {}
            {activeView === 'crm' && isTeam && (
               <div className="max-w-6xl mx-auto animate-fade-in">
                  <div className="flex justify-between items-end mb-8">
                     <div>
                        <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">CRM Clienti</h2>
                        <p className="text-slate-500 dark:text-slate-400 font-medium">Gestisci i profili dei clienti e il loro Tone of Voice.</p>
                     </div>
                     <button onClick={() => openClientModal()} className="flex items-center gap-2 bg-[#ff7b72] hover:bg-[#f0883e] text-white px-5 py-2.5 rounded-xl font-bold transition-colors shadow-md">
                        <Plus className="w-5 h-5"/> Aggiungi Cliente
                     </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                     {clients.map(client => (
                        <div key={client.id} className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm hover:border-[#ff7b72] dark:hover:border-[#ff7b72] transition-colors group">
                           <div className="flex justify-between items-start mb-4">
                              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-xl text-slate-400">{client.name.charAt(0)}</div>
                              <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${client.active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{client.active ? 'Attivo' : 'Inattivo'}</span>
                           </div>
                           <h3 className="font-bold text-xl text-slate-900 dark:text-white mb-2">{client.name}</h3>
                           <div className="flex gap-1.5 mb-6">{client.platforms.map(plat => <span key={`plat-${plat}`} className="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"><PlatformIcon name={plat}/></span>)}</div>
                           <div className="flex gap-2">
                              <button onClick={() => openClientModal(client)} className="flex-1 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl text-sm transition-colors">Gestisci Assets</button>
                              <button onClick={() => deleteClient(client.id)} className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-red-100 dark:hover:bg-red-900/30 text-slate-400 hover:text-red-500 rounded-xl transition-colors" title="Elimina Cliente"><Trash2 className="w-5 h-5"/></button>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            )}

            {/* GESTIONE UTENTI */}
            {}
            {activeView === 'users' && isAdmin && (
               <div className="max-w-6xl mx-auto animate-fade-in">
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Gestione Utenti</h2>
                  <p className="text-slate-500 dark:text-slate-400 mb-8 font-medium">Amministra gli accessi e collega i clienti ai rispettivi profili CRM.</p>
                  
                  <div className="bg-white dark:bg-[#161b22] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                     <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                           <thead>
                              <tr className="bg-slate-50 dark:bg-[#0d1117] text-sm text-slate-500 border-b border-slate-200 dark:border-slate-800">
                                 <th className="p-5 font-bold uppercase tracking-wider">Nome / Email</th>
                                 <th className="p-5 font-bold uppercase tracking-wider">Ruolo</th>
                                 <th className="p-5 font-bold uppercase tracking-wider">Stato</th>
                                 <th className="p-5 font-bold uppercase tracking-wider">Cliente (CRM)</th>
                                 <th className="p-5 font-bold uppercase tracking-wider text-right">Azioni</th>
                              </tr>
                           </thead>
                           <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                              {usersDb.map(user => (
                                 <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-[#161b22]/50 transition-colors">
                                    <td className="p-5">
                                       <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                                            {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover"/> : user.name.charAt(0)}
                                          </div>
                                          <div><p className="font-bold text-slate-900 dark:text-white">{user.name}</p><p className="text-xs font-medium text-slate-500">{user.email}</p></div>
                                       </div>
                                    </td>
                                    <td className="p-5">
                                       <select value={user.role} onChange={(e) => setUsersDb(usersDb.map(u => u.id === user.id ? { ...u, role: e.target.value } : u))} className="bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white font-bold outline-none">
                                          <option value="admin">Admin</option>
                                          <option value="team">Team</option>
                                          <option value="client">Cliente</option>
                                       </select>
                                    </td>
                                    <td className="p-5">
                                       <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${user.status === 'active' ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                          <div className={`w-1.5 h-1.5 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-amber-500'}`}></div> {user.status === 'active' ? 'Attivo' : 'In Attesa'}
                                       </span>
                                    </td>
                                    <td className="p-5">
                                       {user.role === 'client' ? (
                                         <select value={user.linkedClientId || ''} onChange={(e) => setUsersDb(usersDb.map(u => u.id === user.id ? { ...u, linkedClientId: parseInt(e.target.value) || null } : u))} className="w-full max-w-[200px] bg-white dark:bg-[#0d1117] border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-900 dark:text-white font-bold outline-none">
                                            <option value="">Nessun Cliente...</option>
                                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                         </select>
                                       ) : <span className="text-sm font-medium text-slate-400 italic">Non applicabile</span>}
                                    </td>
                                    <td className="p-5 flex justify-end gap-2">
                                       {user.status === 'pending' && <button onClick={() => setUsersDb(usersDb.map(u => u.id === user.id ? { ...u, status: 'active' } : u))} className="p-2 bg-green-50 hover:bg-green-100 text-green-600 rounded-xl transition-colors" title="Approva Utente"><CheckCircle className="w-5 h-5"/></button>}
                                       {user.email !== currentUser.email && <button onClick={() => requestConfirm("Rimuovi Utente", "Sei sicuro di voler rimuovere questo utente dall'accesso al sistema?", () => setUsersDb(usersDb.filter(u => u.id !== user.id)))} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors" title="Elimina Utente"><Trash2 className="w-5 h-5"/></button>}
                                    </td>
                                 </tr>
                              ))}
                           </tbody>
                        </table>
                     </div>
                  </div>
               </div>
            )}

            {/* ASSISTENTE AI */}
            {}
            {activeView === 'ai' && isTeam && (
               <div className="max-w-4xl mx-auto animate-fade-in">
                  <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
                     <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-2xl p-1 mb-8 flex flex-row flex-nowrap overflow-x-auto no-scrollbar gap-1">
                        {[
                          { id: 'copy', label: 'Copy', icon: Edit2 },
                          { id: 'hashtag', label: 'Hashtag', icon: Hash },
                          { id: 'idee', label: 'Idee', icon: Lightbulb },
                          { id: 'rewrite', label: 'Rewrite', icon: RefreshCw }
                        ].map(tab => (
                          <button key={tab.id} onClick={() => setActiveAiTab(tab.id)} className={`flex-1 flex items-center justify-center px-4 py-3 rounded-xl font-bold text-sm transition-colors whitespace-nowrap gap-2 ${activeAiTab === tab.id ? 'bg-slate-100 dark:bg-[#21262d] text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}>
                             <tab.icon className="w-4 h-4"/> {tab.label}
                          </button>
                        ))}
                     </div>

                     <div className="space-y-6">
                        <div>
                           <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Cliente (Applica Tone of Voice automatico)</label>
                           <select value={aiForm.clientId} onChange={e => setAiForm({...aiForm, clientId: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]">
                              <option value="">Nessun cliente (Stile Generico)</option>
                              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                           </select>
                        </div>
                        <div>
                           <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Cosa vuoi comunicare?</label>
                           <textarea rows="4" value={aiForm.prompt} onChange={e => setAiForm({...aiForm, prompt: e.target.value})} placeholder="Scrivi qui l'argomento, il prodotto o l'idea base da sviluppare..." className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium outline-none resize-none focus:border-[#ff7b72]"></textarea>
                        </div>
                        <button onClick={handleAiToolSubmit} disabled={isGeneratingAi} className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff7b72] to-[#f0883e] text-white px-6 py-4 rounded-xl font-bold shadow-lg hover:opacity-90 transition-all disabled:opacity-50">
                           {isGeneratingAi ? <RefreshCw className="w-5 h-5 animate-spin"/> : <Sparkles className="w-5 h-5"/>}
                           {isGeneratingAi ? 'Elaborazione in corso...' : 'Genera con AI'}
                        </button>
                     </div>

                     {aiResult && (
                        <div className="mt-8 animate-fade-in border-t border-slate-200 dark:border-slate-800 pt-8">
                           <h3 className="text-lg font-bold mb-4 text-slate-900 dark:text-white flex items-center gap-2"><Sparkles className="w-5 h-5 text-[#ff7b72]"/> Risultato Generato</h3>
                           <div className="bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 relative group">
                              <button onClick={() => navigator.clipboard.writeText(aiResult)} className="absolute top-4 right-4 text-slate-400 hover:text-[#ff7b72] bg-white dark:bg-[#161b22] p-2 rounded-lg border border-slate-200 dark:border-slate-800 opacity-0 group-hover:opacity-100 transition-all"><Copy className="w-4 h-4"/></button>
                              <pre className="whitespace-pre-wrap font-sans text-slate-700 dark:text-slate-300 leading-relaxed text-sm font-medium">{aiResult}</pre>
                           </div>
                        </div>
                     )}
                  </div>
               </div>
            )}

            {/* PROFILO ACCOUNT */}
            {}
            {activeView === 'profile' && (
               <div className="max-w-2xl mx-auto animate-fade-in">
                  <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-sm">
                     <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Impostazioni Profilo</h2>
                     {profileMessage && <div className="mb-6 p-4 bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 rounded-xl text-sm font-bold flex items-center gap-2"><CheckCircle className="w-4 h-4"/> {profileMessage}</div>}
                     
                     <div className="flex flex-col items-center mb-8 pb-8 border-b border-slate-200 dark:border-slate-800">
                        <div className="relative group cursor-pointer mb-4">
                           <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-700 border-4 border-white dark:border-[#161b22] shadow-lg overflow-hidden flex items-center justify-center text-slate-400 font-bold text-2xl">
                             {profileForm.avatar ? <img src={profileForm.avatar} className="w-full h-full object-cover"/> : currentUser.name.charAt(0)}
                           </div>
                           <label className="absolute bottom-0 right-0 p-2 bg-[#ff7b72] text-white rounded-full shadow-md cursor-pointer hover:bg-[#f0883e] transition-colors">
                              <Camera className="w-4 h-4" />
                              <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                           </label>
                        </div>
                        <p className="text-sm font-bold text-slate-500">Immagine Profilo</p>
                     </div>

                     <div className="space-y-5">
                        <div>
                           <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nome Completo</label>
                           <input type="text" value={profileForm.name} onChange={e => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]" />
                        </div>
                        <div>
                           <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Email (Non modificabile)</label>
                           <input type="email" value={currentUser.email} disabled className="w-full bg-slate-100 dark:bg-[#0d1117]/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-500 font-bold outline-none cursor-not-allowed" />
                        </div>
                        <div>
                           <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nuova Password</label>
                           <div className="relative">
                              <Key className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                              <input type="password" value={profileForm.password} onChange={e => setProfileForm({...profileForm, password: e.target.value})} placeholder="Lascia vuoto per non modificare" className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl pl-12 pr-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]" />
                           </div>
                        </div>
                        <button onClick={handleProfileSave} className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl shadow-lg mt-4 hover:opacity-90 transition-opacity">Salva Modifiche</button>
                     </div>
                  </div>
               </div>
            )}

          </main>
        </div>

        {/* MODALE CLIENTE (CRM) */}
        {}
        {isClientModalOpen && (
           <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
              <div className="bg-white dark:bg-[#161b22] w-full max-w-md rounded-3xl shadow-xl overflow-hidden animate-fade-in border border-slate-200 dark:border-slate-800">
                 <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{clientForm.id ? 'Modifica Cliente' : 'Nuovo Cliente'}</h3>
                    <button onClick={() => setIsClientModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white"><X className="w-5 h-5"/></button>
                 </div>
                 <div className="p-6 space-y-4">
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Nome Cliente</label>
                       <input type="text" value={clientForm.name} onChange={e => setClientForm({...clientForm, name: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none" />
                    </div>
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Piattaforme Collegate</label>
                       <div className="flex gap-2">
                          {['facebook', 'instagram', 'linkedin', 'twitter'].map(plat => (
                             <button key={`mod-plat-${plat}`} onClick={() => togglePlatform(clientForm, setClientForm, plat)} className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${clientForm.platforms.includes(plat) ? 'border-[#ff7b72] bg-[#ff7b72]/10 text-[#ff7b72]' : 'border-slate-200 dark:border-slate-700 text-slate-400 bg-slate-50 dark:bg-[#0d1117]'}`}><PlatformIcon name={plat}/></button>
                          ))}
                       </div>
                    </div>
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Tone of Voice (Istruzioni per AI)</label>
                       <textarea rows="3" value={clientForm.tone} onChange={e => setClientForm({...clientForm, tone: e.target.value})} placeholder="Es. Informale, usa emoji, professionale..." className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium outline-none resize-none"></textarea>
                    </div>
                 </div>
                 <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117] flex justify-end">
                    <button onClick={saveClient} className="bg-[#ff7b72] hover:bg-[#f0883e] text-white px-6 py-3 rounded-xl font-bold shadow-md transition-all">Salva Cliente</button>
                 </div>
              </div>
           </div>
        )}

        {/* CASSETTO POST */}
        {}
        {isPostDrawerOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-lg bg-white dark:bg-[#161b22] h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 animate-slide-in-right">
              <div className="h-20 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 flex-shrink-0 bg-white dark:bg-[#161b22]">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{postForm.id ? (isClient ? 'Visualizza Contenuto' : 'Modifica Post') : 'Nuovo Post'}</h2>
                <div className="flex items-center gap-2">
                   <button onClick={() => setIsPostDrawerOpen(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"><X className="w-6 h-6"/></button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                 {postForm.status === 'needs_revision' && postForm.clientFeedback && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-5 mb-4">
                       <p className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wide mb-2 flex items-center gap-1"><AlertCircle className="w-4 h-4"/> Feedback del Cliente</p>
                       <p className="text-sm font-medium text-red-900 dark:text-red-200">{postForm.clientFeedback}</p>
                    </div>
                 )}

                 {/* Area Media */}
                 <div className="space-y-3">
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Media (Immagine o Video)</label>
                    {postForm.media ? (
                       <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117] flex justify-center items-center h-48">
                          {!isClient && (
                             <button onClick={() => setPostForm({...postForm, media: null, mediaType: null})} className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors z-10 shadow-lg"><X className="w-4 h-4"/></button>
                          )}
                          {postForm.mediaType && postForm.mediaType.startsWith('video') ? (
                             <video src={postForm.media} controls className="max-h-full max-w-full object-contain" />
                          ) : (
                             <img src={postForm.media} alt="Media preview" className="max-h-full max-w-full object-contain" />
                          )}
                       </div>
                    ) : (
                       <label className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors group cursor-pointer block ${(isClient && postForm.id) ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117] opacity-60 cursor-not-allowed' : 'border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#0d1117]'}`}>
                          <input 
                            type="file" 
                            accept="image/*,video/*" 
                            className="hidden" 
                            disabled={isClient && postForm.id}
                            onChange={(e) => {
                               const file = e.target.files[0];
                               if(file) {
                                  setPostForm({...postForm, media: URL.createObjectURL(file), mediaType: file.type});
                               }
                            }} 
                          />
                          <Upload className="w-8 h-8 mx-auto mb-3 text-slate-400 group-hover:text-[#ff7b72] transition-colors" />
                          <p className="text-sm text-slate-600 dark:text-slate-300 font-bold mb-1">Trascina qui o clicca per caricare</p>
                          <p className="text-xs font-medium text-slate-400">PNG, JPG, MP4 (Max 50MB)</p>
                       </label>
                    )}
                 </div>

                 {!isClient && (
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Seleziona Cliente</label>
                       <select value={postForm.clientId} onChange={e => setPostForm({...postForm, clientId: parseInt(e.target.value)})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]">
                          {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                       </select>
                    </div>
                 )}

                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Titolo / Riferimento Interno</label>
                    <input type="text" value={postForm.title} onChange={e => setPostForm({...postForm, title: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]" placeholder="Es. Lancio nuovo prodotto" disabled={isClient && postForm.id} />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Data Pubblicazione</label>
                       <input type="date" value={postForm.date} onChange={e => setPostForm({...postForm, date: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]" disabled={isClient && postForm.id} />
                    </div>
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Ora</label>
                       <input type="time" value={postForm.time} onChange={e => setPostForm({...postForm, time: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]" disabled={isClient && postForm.id} />
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Piattaforme di Destinazione</label>
                    <div className="flex gap-2">
                       {['facebook', 'instagram', 'linkedin', 'twitter'].map(plat => (
                          <button key={`drawer-plat-${plat}`} disabled={isClient && postForm.id} onClick={() => togglePlatform(postForm, setPostForm, plat)} className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${postForm.platforms.includes(plat) ? 'border-[#ff7b72] bg-[#ff7b72]/10 text-[#ff7b72]' : 'border-slate-200 dark:border-slate-700 text-slate-400 bg-slate-50 dark:bg-[#0d1117]'} ${(isClient && postForm.id) && 'opacity-60 cursor-not-allowed'}`}><PlatformIcon name={plat}/></button>
                       ))}
                    </div>
                 </div>

                 <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Testo del Post (Copy)</label>
                    <textarea rows="6" value={postForm.content} onChange={e => setPostForm({...postForm, content: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-medium outline-none resize-none focus:border-[#ff7b72]" disabled={isClient && postForm.id}></textarea>
                 </div>

                 {!isClient && (
                    <div>
                       <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Stato Approvazione</label>
                       <select value={postForm.status} onChange={e => setPostForm({...postForm, status: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-900 dark:text-white font-bold outline-none focus:border-[#ff7b72]">
                          <option value="draft">Bozza (In lavorazione)</option>
                          <option value="in_review">In Approvazione (Inviato al cliente)</option>
                          <option value="needs_revision">Da Revisionare (Rifiutato)</option>
                          <option value="scheduled">Programmato (Approvato dal cliente)</option>
                          <option value="published">Pubblicato (Archivio)</option>
                       </select>
                    </div>
                 )}

                 {/* AZIONI CLIENTE (Se in approvazione) */}
                 {isClient && postForm.status === 'in_review' && (
                    <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                       <p className="text-sm font-bold text-slate-900 dark:text-white">Azioni Cliente</p>
                       <textarea rows="2" placeholder="Scrivi qui eventuali note o richieste di modifica (opzionale)" value={postForm.clientFeedback} onChange={e => setPostForm({...postForm, clientFeedback: e.target.value})} className="w-full bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none resize-none focus:border-red-400"></textarea>
                       <div className="flex gap-3">
                          <button onClick={() => { setPostForm({...postForm, status: 'needs_revision'}); setTimeout(handleSavePost, 50); }} className="flex-1 py-3.5 rounded-xl font-bold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 transition-colors text-sm">Richiedi Modifica</button>
                          <button onClick={() => { setPostForm({...postForm, status: 'scheduled'}); setTimeout(handleSavePost, 50); }} className="flex-1 py-3.5 rounded-xl font-bold text-white bg-green-500 hover:bg-green-600 shadow-md transition-colors text-sm">Approva Post</button>
                       </div>
                    </div>
                 )}
              </div>

              {/* BARRA INFERIORE AZIONI GLOBALI */}
              <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161b22] flex gap-3">
                 {postForm.id && (
                    <button onClick={() => handleDeletePost(postForm.id)} className="px-5 py-3.5 bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 border border-red-200 dark:border-red-800 font-bold rounded-xl transition-all" title="Elimina Definitivamente">
                       <Trash2 className="w-5 h-5"/>
                    </button>
                 )}
                 {(!isClient || !postForm.id) && (
                    <button onClick={handleSavePost} className="flex-1 py-3.5 bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-bold rounded-xl shadow-md transition-all">Salva Contenuto</button>
                 )}
                 {(isClient && postForm.id && postForm.status !== 'in_review') && (
                    <button onClick={() => setIsPostDrawerOpen(false)} className="flex-1 py-3.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-xl transition-all">Chiudi</button>
                 )}
              </div>
            </div>
          </div>
        )}

        {/* MODALE CONFERMA GENERICA (SOSTITUISCE ALERT/CONFIRM) */}
        {confirmDialog.isOpen && (
           <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
              <div className="bg-white dark:bg-[#161b22] w-full max-w-sm rounded-3xl shadow-2xl p-6 text-center border border-slate-200 dark:border-slate-800">
                 <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center mx-auto mb-4 text-red-500">
                    <AlertCircle className="w-8 h-8" />
                 </div>
                 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{confirmDialog.title}</h3>
                 <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 font-medium">{confirmDialog.text}</p>
                 <div className="flex gap-3">
                    <button onClick={() => setConfirmDialog({...confirmDialog, isOpen: false})} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition-colors">Annulla</button>
                    <button onClick={executeConfirm} className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-colors shadow-md">Conferma</button>
                 </div>
              </div>
           </div>
        )}

        {/* WIDGET FLOATING CHAT AI */}
        {isTeam && (
           <div className="fixed bottom-6 right-6 z-[90] flex flex-col items-end">
              {/* Finestra Chat */}
              {isFloatingChatOpen && (
                 <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl w-[340px] sm:w-[380px] h-[500px] mb-4 flex flex-col overflow-hidden animate-fade-in origin-bottom-right">
                    {/* Header Chat */}
                    <div className="bg-gradient-to-r from-[#ff7b72] to-[#f0883e] p-4 flex justify-between items-center text-white shrink-0 shadow-sm">
                       <div className="flex items-center gap-2 font-bold text-lg">
                          <Sparkles className="w-5 h-5" /> Chat AI
                       </div>
                       <button onClick={() => setIsFloatingChatOpen(false)} className="hover:bg-white/20 p-1.5 rounded-lg transition-colors">
                          <X className="w-5 h-5" />
                       </button>
                    </div>
                    
                    {/* Area Messaggi */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50 dark:bg-[#0d1117]">
                       {floatingChatMessages.map((msg, idx) => (
                          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                             <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm font-medium leading-relaxed ${msg.role === 'user' ? 'bg-[#ff7b72] text-white rounded-br-sm shadow-md' : 'bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'}`}>
                                {msg.text}
                             </div>
                          </div>
                       ))}
                       {isFloatingChatLoading && (
                          <div className="flex justify-start">
                             <div className="bg-white dark:bg-[#161b22] border border-slate-200 dark:border-slate-800 p-4 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1.5">
                                <div className="w-2 h-2 bg-[#ff7b72] rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-[#ff7b72] rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
                                <div className="w-2 h-2 bg-[#ff7b72] rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
                             </div>
                          </div>
                       )}
                    </div>

                    {/* Input Chat */}
                    <div className="p-4 bg-white dark:bg-[#161b22] border-t border-slate-200 dark:border-slate-800 shrink-0">
                       <form onSubmit={handleSendFloatingChat} className="flex gap-2 relative">
                          <input 
                             type="text" 
                             value={floatingChatInput}
                             onChange={(e) => setFloatingChatInput(e.target.value)}
                             placeholder="Chiedi qualcosa all'AI..." 
                             className="flex-1 bg-slate-50 dark:bg-[#0d1117] border border-slate-200 dark:border-slate-800 rounded-xl pl-4 pr-12 py-3 text-sm font-medium text-slate-900 dark:text-white outline-none focus:border-[#ff7b72]"
                          />
                          <button 
                             type="submit" 
                             disabled={!floatingChatInput.trim() || isFloatingChatLoading} 
                             className="absolute right-1.5 top-1.5 bottom-1.5 aspect-square bg-[#ff7b72] text-white rounded-lg flex items-center justify-center hover:bg-[#f0883e] disabled:opacity-50 transition-colors shadow-sm"
                          >
                             <Send className="w-4 h-4 ml-0.5" />
                          </button>
                       </form>
                    </div>
                 </div>
              )}

              {/* Tasto Fluttuante */}
              <button 
                 onClick={() => setIsFloatingChatOpen(!isFloatingChatOpen)}
                 className="w-16 h-16 bg-gradient-to-tr from-[#ff7b72] to-[#f0883e] rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-105 hover:shadow-[#ff7b72]/40 hover:shadow-2xl transition-all duration-300"
              >
                 {isFloatingChatOpen ? <X className="w-7 h-7" /> : <MessageCircle className="w-7 h-7" />}
              </button>
           </div>
        )}

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
        .animate-fade-in { animation: fadeIn 0.3s ease-out; }
        .animate-slide-in-right { animation: slideInRight 0.3s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
      `}} />
    </div>
  );
}