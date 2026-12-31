"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Format = "Story" | "Poem" | "Podcast";

const subscribeToMount = () => () => {};

const welcomeQuotes = [
  "Every great story begins with a voice willing to be heard.",
  "Let your words find the light they have been saving.",
  "The page is quiet until your imagination gives it a voice.",
  "Write the thought that would otherwise disappear.",
  "A new line can become a new beginning.",
  "Stories grow wherever a curious mind makes room.",
  "Give your voice a little courage and the world a little wonder.",
  "Poetry begins when the ordinary learns to glow.",
  "Some names belong in stories; yours is already writing one.",
];

const quoteForName = (name: string) => {
  const hash = Array.from(name).reduce(
    (total, character) => total + character.codePointAt(0)!,
    0,
  );
  return welcomeQuotes[hash % welcomeQuotes.length];
};

const normalizePhoneNumber = (value: string) => {
  const trimmed = value.trim();
  const digits = trimmed.replace(/[^\d]/g, "");

  if (trimmed.startsWith("+")) {
    return `+${digits}`;
  }

  if (/^(?:\+?91)?[6-9]\d{9}$/.test(trimmed.replace(/[\s()-]/g, ""))) {
    const indianNumber = digits.slice(-10);
    return `+91${indianNumber}`;
  }

  return trimmed;
};

type BlogPost = {
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string[];
};

const blogPosts: BlogPost[] = [
  {
    title: "Why a quiet reading space matters",
    category: "Notes from Inkwell",
    date: "December 30",
    excerpt: "On attention, slower publishing, and giving independent writing room to breathe.",
    body: [
      "Independent writing asks for attention. Not the brief attention of a crowded feed, but the patient kind that allows a sentence to unfold and an unfamiliar voice to remain unfamiliar.",
      "Inkwell is designed around that belief. A quiet reading space can make room for new writers, thoughtful criticism, and the kind of stories that do not need to compete for every second.",
      "As the community grows, we will continue to favor readable typography, useful discovery, and respectful conversations over urgency and clutter.",
    ],
  },
  {
    title: "Writing across languages",
    category: "Creator guide",
    date: "December 28",
    excerpt: "A practical invitation to publish in English, Hindi, and the languages closest to your voice.",
    body: [
      "Writing in more than one language is not simply a matter of translation. Each language carries its own rhythm, memory, and way of noticing the world.",
      "When you publish, preserve the language in which the piece feels most alive. Add context or a translation when it helps a reader, but do not let another language become a barrier to authenticity.",
      "Future Inkwell tools will make language discovery easier while keeping each piece in the writer's chosen form.",
    ],
  },
  {
    title: "From prompt to finished piece",
    category: "Writing practice",
    date: "December 24",
    excerpt: "A simple routine for turning a daily writing task into a piece worth revisiting.",
    body: [
      "A prompt is not a requirement to finish immediately. It can be the first line in a notebook, a remembered detail, or a question carried through the day.",
      "Try writing freely for ten minutes, choose one strong image, and return to it tomorrow. Revision often begins when we stop trying to use every idea and start listening to the one that remains.",
      "When a piece feels complete, read it aloud, check its pacing, and give it a title that opens a door rather than explaining every room.",
    ],
  },
];

type Piece = {
  id: number;
  authorId?: string;
  format: Format;
  title: string;
  excerpt: string;
  author: string;
  initials: string;
  time: string;
  tags: string[];
  cover: "sage" | "rose" | "blue" | "gold";
  likes: number;
  saved?: boolean;
};

const demoPieces: Piece[] = [
  {
    id: 1,
    format: "Story",
    title: "The hour before the train",
    excerpt:
      "At the small station in Bellwether, every departure was preceded by a soft blue hush. Mara knew because she had listened for it all morning.",
    author: "Elena Mar",
    initials: "EM",
    time: "8 min read",
    tags: ["Fiction", "Small places"],
    cover: "sage",
    likes: 128,
  },
  {
    id: 2,
    format: "Poem",
    title: "Inventory of light",
    excerpt:
      "A bowl left out for rain.\nA spoon with its small silver moon.\nThe windows keeping their quiet counsel.",
    author: "Noor Bell",
    initials: "NB",
    time: "2 min read",
    tags: ["Poetry", "Nature"],
    cover: "rose",
    likes: 94,
  },
  {
    id: 3,
    format: "Podcast",
    title: "Making a home for quiet",
    excerpt:
      "An intimate conversation about attention, stillness, and the rooms we make for ourselves.",
    author: "Jonah Reed",
    initials: "JR",
    time: "32 min episode",
    tags: ["Culture", "Conversation"],
    cover: "blue",
    likes: 76,
  },
  {
    id: 4,
    format: "Story",
    title: "A field guide to leaving",
    excerpt:
      "The mapmaker drew no roads across the valley. Instead, she marked the places where the old selves had learned to disappear.",
    author: "Clara Wren",
    initials: "CW",
    time: "11 min read",
    tags: ["Fiction", "Journeys"],
    cover: "gold",
    likes: 112,
  },
  {
    id: 5,
    format: "Poem",
    title: "सुबह की खिड़की",
    excerpt:
      "एक खिड़की खुलती है,\nरौशनी धीरे-धीरे घर में आती है,\nऔर रात का लिखा हुआ कुछ\nधूप में मिट जाता है।",
    author: "Inkwell Editorial",
    initials: "IE",
    time: "2 min read",
    tags: ["Hindi", "Original demo"],
    cover: "sage",
    likes: 63,
  },
];

const chapters = [
  ["00:00", "The invitation"],
  ["06:14", "Rooms and rituals"],
  ["18:42", "Practicing quiet"],
  ["27:30", "A closing thought"],
];

const dailyPrompts = [
  {
    en: ["Write about a door you almost opened.", "Let the door hold a memory, a chance, or a goodbye. Share it with #AlmostOpen."],
    hi: ["उस दरवाज़े के बारे में लिखिए जिसे आपने लगभग खोल दिया था।", "दरवाज़े में कोई याद, कोई अवसर या विदाई का अर्थ खोजिए। इसे #लगभगखुला लिखकर साझा करें।"],
  },
  {
    en: ["Write a letter to a season.", "Tell summer, monsoon, winter, or spring what it changed in you. Share it with #SeasonLetter."],
    hi: ["किसी ऋतु को पत्र लिखिए।", "गर्मी, बरसात, सर्दी या बसंत को बताइए कि उन्होंने आपको कैसे बदला। #ऋतुपत्र के साथ साझा करें।"],
  },
  {
    en: ["Describe a city from the point of view of rain.", "Follow one drop through streets, roofs, windows, and lives. Share it with #RainCity."],
    hi: ["बरसात की नजर से किसी शहर का वर्णन कीजिए।", "एक बूंद को सड़क, छत, खिड़की और लोगों के जीवन से गुज़रते देखिए। #बारिशशहर साझा करें।"],
  },
  {
    en: ["Begin with: “We found it after everyone left.”", "Continue as a story, poem, or short podcast script. Share it with #AfterEveryone."],
    hi: ["“सबके चले जाने के बाद हमें वह मिला।” इस वाक्य से शुरुआत कीजिए।", "इसे कहानी, कविता या छोटे पॉडकास्ट स्क्रिप्ट में आगे बढ़ाइए। #सबकेबाद साझा करें।"],
  },
  {
    en: ["Write about a skill your grandparents knew.", "Preserve the memory of a craft, recipe, song, or everyday wisdom. Share it with #InheritedSkill."],
    hi: ["अपने दादा-दादी या नाना-नानी द्वारा जाने गए किसी हुनर पर लिखिए।", "किसी कला, रेसिपी, गीत या जीवन-सूझ को यादों में सँजोइए। #परंपराकाहुनर साझा करें।"],
  },
];

export default function Home() {
  const hasMounted = useSyncExternalStore(
    subscribeToMount,
    () => true,
    () => false,
  );
  const [filter, setFilter] = useState<"All" | Format>("All");
  const [search, setSearch] = useState("");
  const [pieces, setPieces] = useState<Piece[]>(demoPieces);
  const [piecesError, setPiecesError] = useState("");
  const [piecesLoading, setPiecesLoading] = useState(true);
  const [saved, setSaved] = useState<number[]>([]);
  const [liked, setLiked] = useState<number[]>([]);
  const [selected, setSelected] = useState<Piece | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [blogPost, setBlogPost] = useState<BlogPost | null>(null);
  const [studioFormat, setStudioFormat] = useState<Format>("Story");
  const [draftText, setDraftText] = useState("");
  const [draftTitle, setDraftTitle] = useState("");
  const [draftTags, setDraftTags] = useState("");
  const [publishError, setPublishError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [messagesOpen, setMessagesOpen] = useState(false);
  const [welcome, setWelcome] = useState<{ name: string; quote: string } | null>(null);
  const [promptLanguage, setPromptLanguage] = useState<"English" | "Hindi">("English");
  const [promptIndex, setPromptIndex] = useState(0);
  const [authMode, setAuthMode] = useState<"signup" | "signin">("signup");
  const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileBio, setProfileBio] = useState(() =>
    typeof window === "undefined" ? "" : localStorage.getItem("inkwell-profile-bio") || "",
  );
  const [signedInName, setSignedInName] = useState(() =>
    typeof window === "undefined" ? "" : localStorage.getItem("inkwell-profile-name") || "",
  );
  const [following, setFollowing] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem("inkwell-following");
    return stored ? JSON.parse(stored) : [];
  });
  const [featuredPeriod, setFeaturedPeriod] = useState<"Daily" | "Weekly" | "Monthly">("Daily");

  useEffect(() => {
    localStorage.setItem("inkwell-following", JSON.stringify(following));
  }, [following]);

  useEffect(() => {
    let mounted = true;

    const fetchPieces = async () => {
      setPiecesLoading(true);
      setPiecesError("");
      const { data, error } = await supabase
        .from("pieces")
        .select("id,title,format,body,tags,created_at,author_id,profiles:profiles(pen_name)")
        .eq("visibility", "Public")
        .order("created_at", { ascending: false });

      if (!mounted) return;
      if (error) {
        setPiecesError(error.message);
        setPieces(demoPieces);
      } else {
        const rows: Piece[] = (data || []).map((row) => {
          const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
          const authorName = profile?.pen_name || "Inkwell Writer";
          return {
            id: Number(row.id),
            authorId: row.author_id,
            format: row.format as Format,
            title: row.title,
            excerpt: row.body,
            author: authorName,
            initials: authorName
              .split(/\s+/)
              .map((part: string) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase(),
            time: `${Math.max(1, Math.ceil(row.body.trim().split(/\s+/).length / 180))} min read`,
            tags: row.tags || [],
            cover: row.format === "Poem" ? "rose" : row.format === "Podcast" ? "blue" : "sage",
            likes: 0,
          };
        });
        setPieces(rows);
      }
      setPiecesLoading(false);
    };

    fetchPieces();
    return () => {
      mounted = false;
    };
  }, [signedInName]);

  useEffect(() => {
    if (!welcome) return;
    const timeout = setTimeout(() => setWelcome(null), 5200);
    return () => clearTimeout(timeout);
  }, [welcome]);

  useEffect(() => {
    let mounted = true;

    const loadSession = async () => {
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;
      if (!mounted || !user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("pen_name,bio")
        .eq("id", user.id)
        .maybeSingle();

      setSignedInName(profile?.pen_name || user.email || "Writer");
      setProfileName(profile?.pen_name || "");
      setProfileBio(profile?.bio || "");
    };

    loadSession();
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (!session) {
        setSignedInName("");
        return;
      }
      setSignedInName(session.user.email || "Writer");
    });

    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const now = new Date();
      const start = new Date(now.getFullYear(), 0, 0);
      const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86400000);
      setPromptIndex(dayOfYear % dailyPrompts.length);
    }, 0);
    return () => clearTimeout(timeout);
  }, []);
  const [fontSize, setFontSize] = useState(19);
  const [darkReader, setDarkReader] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState("1x");
  const openingSeen = useSyncExternalStore(
    subscribeToMount,
    () => sessionStorage.getItem("inkwell-opening-seen") === "true",
    () => true,
  );
  const [openingDismissed, setOpeningDismissed] = useState(false);
  const openingVisible = !openingSeen && !openingDismissed;

  useEffect(() => {
    if (!openingVisible) return;
    const timeout = setTimeout(() => {
      sessionStorage.setItem("inkwell-opening-seen", "true");
      setOpeningDismissed(true);
    }, 3800);
    return () => clearTimeout(timeout);
  }, [openingVisible]);

  const visiblePieces = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pieces.filter((piece) => {
      const formatMatches = filter === "All" || piece.format === filter;
      const searchMatches =
        !query ||
        `${piece.title} ${piece.excerpt} ${piece.author} ${piece.tags.join(" ")}`
          .toLowerCase()
          .includes(query);
      return formatMatches && searchMatches;
    });
  }, [filter, search, pieces]);

  const toggleSaved = (id: number) =>
    setSaved((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const toggleLiked = (id: number) =>
    setLiked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const openReader = (piece: Piece) => {
    setSelected(piece);
    setShowTranscript(false);
    setPlaying(false);
  };

  const studioWordCount = draftText.trim()
    ? draftText.trim().split(/\s+/).length
    : 0;
  const studioWordLimit = studioFormat === "Poem" ? 1000 : 2000;
  const activePrompt = dailyPrompts[promptIndex];

  const publishDraft = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPublishError("");

    if (studioWordCount > studioWordLimit) {
      setPublishError(`${studioFormat}s are limited to ${studioWordLimit} words.`);
      return;
    }

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !sessionData.session) {
      setPublishError("Sign in or create an account before publishing.");
      setStudioOpen(false);
      setAccountOpen(true);
      return;
    }

    setPublishing(true);
    const tags = draftTags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    const { error } = await supabase.from("pieces").insert({
      author_id: sessionData.session.user.id,
      title: draftTitle.trim(),
      format: studioFormat,
      body: draftText,
      tags,
      visibility: "Public",
    });
    setPublishing(false);

    if (error) {
      setPublishError(error.message);
      return;
    }

    setStudioOpen(false);
    setDraftText("");
    setDraftTitle("");
    setDraftTags("");
    setPiecesError("");

    const { data: refreshed, error: refreshError } = await supabase
      .from("pieces")
      .select("id,title,format,body,tags,created_at,author_id")
      .eq("visibility", "Public")
      .order("created_at", { ascending: false });
    if (refreshError) {
      setPiecesError(refreshError.message);
      return;
    }
    const authorName = signedInName || "Inkwell Writer";
    setPieces((refreshed || []).map((row) => ({
      id: Number(row.id),
      authorId: row.author_id,
      format: row.format as Format,
      title: row.title,
      excerpt: row.body,
      author: authorName,
      initials: authorName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      time: `${Math.max(1, Math.ceil(row.body.trim().split(/\s+/).length / 180))} min read`,
      tags: row.tags || [],
      cover: row.format === "Poem" ? "rose" : row.format === "Podcast" ? "blue" : "sage",
      likes: 0,
    })));
  };

  const toggleFollow = (name: string) =>
    setFollowing((current) =>
      current.includes(name)
        ? current.filter((writer) => writer !== name)
        : [...current, name],
    );

  const createAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = profileName.trim();
    let resolvedName = name || "Writer";
    setAuthError("");

    if (authMethod === "phone") {
      const normalizedPhone = normalizePhoneNumber(phone);
      if (!/^\+[1-9]\d{7,14}$/.test(normalizedPhone)) {
        setAuthError("Enter a valid India number (10 digits) or an international number beginning with +.");
        return;
      }

      if (!otpSent) {
        const { error } = await supabase.auth.signInWithOtp({
          phone: normalizedPhone,
          options: {
            data: authMode === "signup" ? { pen_name: name } : undefined,
          },
        });
        if (error) {
          setAuthError(
            error.message.toLowerCase().includes("unsupported phone provider")
              ? "SMS sign-in is not configured yet. Enable Phone Auth and add a supported SMS provider in Supabase."
              : error.message,
          );
          return;
        }
        setOtpSent(true);
        setAuthError("");
        return;
      }

      if (!/^\d{6}$/.test(otp)) {
        setAuthError("Enter the 6-digit code sent to your phone.");
        return;
      }

      const { data, error } = await supabase.auth.verifyOtp({
        phone: normalizedPhone,
        token: otp,
        type: "sms",
      });
      if (error) {
        setAuthError(
          error.message.toLowerCase().includes("unsupported phone provider")
            ? "SMS sign-in is not configured yet. Enable Phone Auth and add a supported SMS provider in Supabase."
            : error.message,
        );
        return;
      }
      if (data.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("pen_name,bio")
          .eq("id", data.user.id)
          .maybeSingle();
        resolvedName =
          profile?.pen_name ||
          name ||
          data.user.phone ||
          "Writer";
        setSignedInName(resolvedName);
        setProfileName(profile?.pen_name || name);
        setProfileBio(profile?.bio || "");
        setWelcome({ name: resolvedName, quote: quoteForName(resolvedName) });
        setAccountOpen(false);
        setOtp("");
        setOtpSent(false);
      }
      return;
    }

    if (!email || password.length < 6 || (authMode === "signup" && !name)) {
      setAuthError("Add your email, a password of at least 6 characters, and a pen name for signup.");
      return;
    }

    if (authMode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            pen_name: name,
          },
        },
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (data.user && !data.session) {
        setAuthError("Account created. Check your email to confirm your address, then sign in.");
        setAuthMode("signin");
        return;
      }
    } else {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (authData.user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("pen_name,bio")
          .eq("id", authData.user.id)
          .maybeSingle();
        resolvedName =
          profile?.pen_name || authData.user.email?.split("@")[0] || "Writer";
        setSignedInName(resolvedName);
        setProfileName(profile?.pen_name || "");
        setProfileBio(profile?.bio || "");
      }
    }

    if (authMode === "signup") setSignedInName(name);
    const signedName = authMode === "signup" ? name : resolvedName;
    setWelcome({ name: signedName, quote: quoteForName(signedName) });
    setAccountOpen(false);
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSignedInName("");
    setProfileName("");
    setProfileBio("");
  };

  return (
    <div className="inkwell-app">
      {openingVisible && (
        <div className="ink-reveal" role="status" aria-label="Inkwell opening">
          <div className="ink-wash" />
          <div className="ink-lines" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="floating-words" aria-hidden="true">
            <span>stories</span>
            <span>poetry</span>
            <span>podcasts</span>
            <span>voices</span>
            <span>words</span>
            <span>imagination</span>
          </div>
          <div className="ink-wordmark">
            <span>Inkwell</span>
            <small>Every voice has a place</small>
          </div>
          <button
            type="button"
            className="skip-opening"
            onClick={() => {
              sessionStorage.setItem("inkwell-opening-seen", "true");
              setOpeningDismissed(true);
            }}
          >
            Skip
          </button>
        </div>
      )}
      {welcome && (
        <div className="welcome-backdrop" role="dialog" aria-modal="true" aria-label={`Welcome ${welcome.name}`}>
          <div className="welcome-card">
            <button type="button" className="welcome-close" onClick={() => setWelcome(null)} aria-label="Close welcome">×</button>
            <p className="eyebrow">WELCOME TO INKWELL</p>
            <div className="welcome-ornament" aria-hidden="true">✦</div>
            <h2>Welcome, {welcome.name}</h2>
            <blockquote>“{welcome.quote}”</blockquote>
            <p>Your words have a place here.</p>
          </div>
        </div>
      )}
      <header className="site-header">
        <a className="wordmark" href="#" onClick={() => setSelected(null)}>
          Inkwell<span>.</span>
        </a>

        <nav className="feed-tabs" aria-label="Feed filters">
          {(["All", "Stories", "Poems", "Podcasts"] as const).map((item) => {
            const value = item === "Stories" ? "Story" : item === "Poems" ? "Poem" : item === "Podcasts" ? "Podcast" : "All";
            return (
              <button
                key={item}
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {item}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search Inkwell"
              aria-label="Search Inkwell"
            />
          </label>
          <button className="icon-button" aria-label="Reading list" onClick={() => setFilter("All")}>
            ♡
            {saved.length > 0 && <b>{saved.length}</b>}
          </button>
          <button className="create-button" onClick={() => setStudioOpen(true)}>
            <span>＋</span> Write or Record
          </button>
          <button
            className="account-button"
            onClick={() => setAccountOpen(true)}
            aria-label={signedInName ? `Open ${signedInName}'s account` : "Create account"}
          >
            <span>{signedInName ? signedInName.slice(0, 1).toUpperCase() : "A"}</span>
            <small>{signedInName || "Account"}</small>
          </button>
        </div>
      </header>

      <nav className="blog-nav" aria-label="Inkwell journal">
        <a href="#inkwell-journal">Inkwell Journal · Read our blog</a>
      </nav>

      {selected ? (
        <main
          className={`reader ${darkReader ? "reader-dark" : ""} ${selected.format === "Poem" ? "poem-reader" : ""}`}
        >
          <div className="reader-toolbar">
            <button onClick={() => setSelected(null)}>← Back to feed</button>
            <div>
              <button onClick={() => setFontSize((size) => Math.max(16, size - 1))} aria-label="Decrease font size">A−</button>
              <button onClick={() => setFontSize((size) => Math.min(24, size + 1))} aria-label="Increase font size">A+</button>
              <button onClick={() => setDarkReader((current) => !current)} aria-label="Toggle reader theme">
                {darkReader ? "☀" : "◐"}
              </button>
            </div>
          </div>

          <article className="reader-content" style={{ "--reading-size": `${fontSize}px` } as React.CSSProperties}>
            <span className={`format-pill ${selected.format.toLowerCase()}`}>{selected.format}</span>
            <h1>{selected.title}</h1>
            <p className="reader-dek">{selected.excerpt.split("\n")[0]}</p>
            <div className="reader-byline">
              <span className={`avatar ${selected.cover}`}>{selected.initials}</span>
              <div>
                {selected.authorId ? (
                  <Link href={`/writers/${selected.authorId}`}><strong>{selected.author}</strong></Link>
                ) : (
                  <strong>{selected.author}</strong>
                )}
                <small>{selected.time} · Published today</small>
              </div>
            </div>

            {selected.format === "Podcast" ? (
              <section className="episode">
                <div className="episode-art">
                  <span>INKWELL</span>
                  <h2>Making a home for quiet</h2>
                  <p>An episode by Jonah Reed</p>
                </div>
                <div className="player">
                  <button className="play-button" onClick={() => setPlaying((current) => !current)} aria-label={playing ? "Pause" : "Play"}>
                    {playing ? "Ⅱ" : "▶"}
                  </button>
                  <div className="track">
                    <span className={playing ? "progress active" : "progress"} />
                    <div><small>06:14</small><small>32:08</small></div>
                  </div>
                  <select value={speed} onChange={(event) => setSpeed(event.target.value)} aria-label="Playback speed">
                    <option>1x</option><option>1.25x</option><option>1.5x</option>
                  </select>
                </div>
                <div className="episode-detail">
                  <div className="chapters">
                    <p className="eyebrow">CHAPTERS</p>
                    {chapters.map(([time, title]) => (
                      <button key={time}><b>{time}</b><span>{title}</span></button>
                    ))}
                  </div>
                  <div>
                    <button className="transcript-toggle" onClick={() => setShowTranscript((current) => !current)}>
                      {showTranscript ? "Hide" : "Show"} transcript
                    </button>
                    {showTranscript && (
                      <p className="transcript">
                        [00:00] Welcome to Inkwell. Today we are talking about quiet—not silence, exactly, but the gentle room we make for attention.
                      </p>
                    )}
                  </div>
                </div>
              </section>
            ) : (
              <div className={`prose ${selected.format === "Poem" ? "poem" : ""}`}>
                {selected.format === "Poem" && selected.id === 5 ? (
                  <>
                    <p>एक खिड़की खुलती है,</p>
                    <p>रौशनी धीरे-धीरे घर में आती है,</p>
                    <p>और रात का लिखा हुआ कुछ</p>
                    <p>धूप में मिट जाता है।</p>
                    <p>चाय की भाप में मौसम बदलता है,</p>
                    <p>पंखे की धीमी आवाज़ के साथ</p>
                    <p>किसी पुराने गीत की याद</p>
                    <p>फिर से अपना पता पूछती है।</p>
                    <p>मैं भीगते शहर को देखता हूँ—</p>
                    <p>हर सड़क पर एक नई सुबह,</p>
                    <p>हर मन में कोई अधूरी उम्मीद,</p>
                    <p>जो दिन को लिखते-लिखते</p>
                    <p>चलने लगती है।</p>
                    <p>शायद जीवन यही है:</p>
                    <p>खिड़की खोलना, साँस लेना,</p>
                    <p>और उस रौशनी को अपना नाम देना</p>
                    <p>जो हमारे हाथ में ठहरती है।</p>
                  </>
                ) : selected.format === "Poem" ? (
                  <>
                    <p>A bowl left out for rain.</p>
                    <p>A spoon with its small silver moon.</p>
                    <p>The windows keeping their quiet counsel.</p>
                    <p>Morning arrives in increments:</p>
                    <p>a thread of gold, a warmed cup,</p>
                    <p>the pale breath of an ordinary day.</p>
                    <p>Beyond the garden gate, the river repeats</p>
                    <p>the names of every cloud it has carried.</p>
                    <p>We call this silence, though it is not empty:</p>
                    <p>it holds the rustle of an opening leaf,</p>
                    <p>the careful breathing of the earth,</p>
                    <p>and all the words we have not yet learned.</p>
                    <p>At noon, the windows become mirrors.</p>
                    <p>We look up from our unfinished work</p>
                    <p>and see time passing through us gently,</p>
                    <p>holding us in the warm palm of light.</p>
                    <p>By evening, shadows gather at the threshold.</p>
                    <p>The house closes its hands around the dusk.</p>
                    <p>One lamp appears, a small obedient sun.</p>
                    <p>Outside, the first stars begin their patient list.</p>
                    <p>We do not need to answer every question.</p>
                    <p>We do not need to gather all the roads.</p>
                    <p>Sometimes the whole beautiful world</p>
                    <p>is a bowl left out for rain.</p>
                  </>
                ) : (
                  <>
                    <p>At the small station in Bellwether, every departure was preceded by a soft blue hush. Mara knew because she had listened for it all morning, standing beneath the clock with one hand folded around the other. The stationmaster had polished the brass face until it seemed to hold a little piece of sky, and Mara watched the long hand move with the solemn patience of someone counting a lifetime.</p>
                    <p>The train had not arrived, but already the platform seemed to lean toward it. A dog slept beside the ticket window. A florist waited with three bunches of late dahlias, each stem wrapped in newspaper and string. Mara was going to the city to collect a suitcase, but that was only the reason she had given her mother. The true reason was the empty drawer beneath the kitchen table and the letter inside it, written in a hand she had tried to forget.</p>
                    <p>There are moments in life that seem to contain their own weather. Mara felt the air change around her: the particular pressure of a door opening somewhere else, and the knowledge that once she crossed the platform, the landscape behind her would become a memory. She remembered summers spent walking the abandoned railway line with her brother, when they collected pale stones and invented histories for each one. They had believed every object had a story waiting to be found.</p>
                    <p>Her brother, Thomas, had left Bellwether on a winter morning ten years earlier. He took with him a green canvas bag and the old radio that once sat in the kitchen. Mara had been seventeen then, and she had said nothing when he climbed into the taxi. She had watched the tire marks disappear in the snow and decided that anger was easier than asking where he meant to go.</p>
                    <p>Now, the letter he had written was folded beneath a loose page of an old recipe book. Mara had found it only after her mother went away for a week and the house began to reveal the small evidence of all the lives it had sheltered. The letter did not apologize. Instead, Thomas described the station in a distant town, the exact shade of light at dusk, and a woman who sold pears from a blue stall. At the bottom he had written, “Come when you are ready. I will wait, though I may not know what for.”</p>
                    <p>Mara had spent three nights reading those lines. She had carried the letter in her coat pocket and taken it out in the dark, as though it might change when no one was looking. She thought of every harsh sentence they had exchanged, every silence mistaken for certainty, and wondered whether a person could become lost not by leaving, but by refusing to imagine a way back.</p>
                    <p>A porter rolled a luggage trolley past her. The wheels made a soft clicking sound against the cracks in the platform. Mara looked toward the edge of town, where the rooftops became pale against the hills. Somewhere beyond them, the road curved into a valley and disappeared. She had never understood why departures so often seemed to happen in the open, while arrivals were hidden behind buildings and ordinary routines.</p>
                    <p>The stationmaster called the train’s approach. Conversations stopped in the shelter. Someone opened a packet of biscuits. The dog lifted its head, listened, and placed it down again. Mara checked the watch around her wrist. It had belonged to Thomas. He had left it on the kitchen table the night before his departure, beside a glass of milk he never drank.</p>
                    <p>When the engine appeared, it did not arrive with thunder. It came in a thin ribbon of smoke, bright against the morning, carrying all the ordinary hopes of the people waiting. Mara felt the old fear rise in her chest, familiar as a room. She imagined stepping aboard and returning to Bellwether unchanged. She imagined staying, and letting the letter remain a secret beneath the recipes.</p>
                    <p>Then a small boy in front of her dropped a red mitten. No one noticed at first. Mara bent down and picked it up. The child looked at her with the serious confusion of someone discovering that a stranger could also be kind. When she handed it back, he smiled, and Mara understood that a beginning could be almost this small: a gesture, a name, the courage to turn toward another person.</p>
                    <p>She boarded the train with the letter pressed against her heart. As the carriage moved, Bellwether passed in fragments—the florist’s blue awning, the clock tower, the line of trees beyond the schoolyard. Mara watched until each piece softened into the distance. She did not know what Thomas would say, or whether forgiveness would arrive in one clear moment. She knew only that the train was carrying her toward a question she could no longer leave unanswered.</p>
                    <p>For the first hour, she watched the countryside. Fields opened and closed around the windows. Crows walked in the wet grass, and occasional houses appeared at the ends of narrow lanes. Mara began to imagine Thomas’s life: the room he might have rented, the cups he used, the routes he took when he wanted to think. She realized that memory had made him still, while the brother she might meet had continued to change.</p>
                    <p>At the next station, a woman entered with a sleeping child and sat opposite Mara. The child’s head rested against the window, leaving a small circle of fog. Mara remembered Thomas at that age, always asking how things worked. Why did rivers move downhill? Where did the moon go in daylight? Why could a person be angry and miss someone at the same time?</p>
                    <p>Mara smiled at the memory. The train gathered speed. The afternoon opened over the fields, and somewhere beyond the hills, Thomas was waiting. Mara did not know whether she was ready. Perhaps readiness was never the point. Perhaps it was simply the willingness to arrive, carrying every unfinished word, and begin again.</p>
                  </>
                )}
              </div>
            )}
          </article>
        </main>
      ) : (
        <main>
          <section className="discovery">
            <div className="discovery-heading">
              <div>
                <p className="eyebrow">AN INDEPENDENT LITERARY HOME</p>
                <h1>Read slowly.<br />Create freely.</h1>
                <p>A calm place for stories, poems, and voices worth spending time with.</p>
              </div>
              <div className="issue-note">
                <span>THIS WEEK’S ISSUE</span>
                <strong>On belonging</strong>
                <small>Curated stories for the quieter hours.</small>
              </div>
            </div>

            <section className="journal-section" id="inkwell-journal">
              <div className="journal-heading">
                <div>
                  <p className="eyebrow">INKWELL JOURNAL</p>
                  <h2>From the editors’ desk</h2>
                </div>
                <p>Ideas on writing, reading, language, and building a more thoughtful creative space.</p>
              </div>
              <div className="blog-grid">
                {blogPosts.map((post) => (
                  <article className="blog-card" key={post.title}>
                    <div className="blog-card-meta">
                      <span>{post.category}</span>
                      <time>{post.date}</time>
                    </div>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt}</p>
                    <button onClick={() => setBlogPost(post)}>Read article →</button>
                  </article>
                ))}
              </div>
            </section>

            <section className="community-highlights">
              <div className="prompt-card">
                <p className="eyebrow">TODAY’S WRITING PROMPT</p>
                <div className="prompt-language">
                  {(["English", "Hindi"] as const).map((language) => (
                    <button
                      key={language}
                      className={promptLanguage === language ? "active" : ""}
                      onClick={() => setPromptLanguage(language)}
                    >
                      {language}
                    </button>
                  ))}
                </div>
                {promptLanguage === "English" ? (
                  <>
                    <h2>{activePrompt.en[0]}</h2>
                    <p>{activePrompt.en[1]}</p>
                  </>
                ) : (
                  <>
                    <h2 lang="hi">{activePrompt.hi[0]}</h2>
                    <p lang="hi">{activePrompt.hi[1]}</p>
                  </>
                )}
                <div className="prompt-actions">
                  <button onClick={() => setStudioOpen(true)}>Start writing</button>
                  <button
                    className="next-prompt"
                    onClick={() => setPromptIndex((current) => (current + 1) % dailyPrompts.length)}
                  >
                    Next prompt →
                  </button>
                </div>
              </div>

              <div className="featured-card">
                <div className="featured-heading">
                  <div>
                    <p className="eyebrow">PREVIEW · EDITOR’S SELECTION</p>
                    <h2>Featured work</h2>
                  </div>
                  <div className="period-tabs">
                    {(["Daily", "Weekly", "Monthly"] as const).map((period) => (
                      <button
                        key={period}
                        className={featuredPeriod === period ? "active" : ""}
                        onClick={() => setFeaturedPeriod(period)}
                      >
                        {period}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="featured-list">
                  {pieces.slice(0, featuredPeriod === "Monthly" ? 4 : 3).map((piece, index) => (
                    <button key={piece.id} onClick={() => openReader(piece)}>
                      <span className="rank">{String(index + 1).padStart(2, "0")}</span>
                      <span>
                        <small>{piece.format} · {piece.time}</small>
                        <strong>{piece.title}</strong>
                        <em>by {piece.author}</em>
                      </span>
                      <b>♥ {piece.likes + (featuredPeriod === "Monthly" ? index * 22 : 0)}</b>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <section className="suggested-writers">
              <div>
                <p className="eyebrow">COMMUNITY PREVIEW</p>
                <h2>Suggested creator profiles</h2>
                <small>Example profiles shown while the community grows.</small>
              </div>
              <div className="writer-list">
                {[
                  ["Elena Mar", "Stories about memory", "EM"],
                  ["Noor Bell", "Poetry & quiet places", "NB"],
                  ["Jonah Reed", "Culture conversations", "JR"],
                ].map(([name, bio, initials]) => (
                  <div className="writer-card" key={name}>
                    <span className="avatar sage">{initials}</span>
                    <span><strong>{name}</strong><small>{bio}</small></span>
                    <button
                      className={following.includes(name) ? "following" : ""}
                      onClick={() => toggleFollow(name)}
                    >
                      {following.includes(name) ? "Following" : "Follow"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            <div className="feed-heading">
              <h2>{filter === "All" ? "The latest" : `${filter} for slow afternoons`}</h2>
              <span>{visiblePieces.length} pieces</span>
            </div>

            {(!hasMounted || piecesLoading) && (
              <div className="feed-status">Loading pieces…</div>
            )}
            {piecesError && (
              <div className="feed-status feed-error" role="alert">
                Unable to load Supabase pieces: {piecesError}
              </div>
            )}

            {!hasMounted || piecesLoading ? null : visiblePieces.length === 0 ? (
              <div className="empty-feed">No pieces match your search. Try another word or format.</div>
            ) : (
              <div className="piece-grid">
                {visiblePieces.map((piece, index) => (
                  <article className={`piece-card ${index === 0 ? "featured" : ""}`} key={piece.id}>
                    <button className={`cover cover-${piece.cover}`} onClick={() => openReader(piece)} aria-label={`Read ${piece.title}`}>
                      <span className="cover-label">{piece.format}</span>
                      <span className="cover-art" aria-hidden="true">
                        {piece.format === "Poem" ? "“" : piece.format === "Podcast" ? "≋" : "✦"}
                      </span>
                    </button>
                    <div className="piece-body">
                      <div className="piece-meta">
                        <span className={`format-pill ${piece.format.toLowerCase()}`}>{piece.format}</span>
                        <span>{piece.time}</span>
                      </div>
                      <button className="piece-title" onClick={() => openReader(piece)}>{piece.title}</button>
                      <p className={piece.format === "Poem" ? "excerpt poem-excerpt" : "excerpt"}>{piece.excerpt}</p>
                      <div className="author-row">
                        <span className={`avatar ${piece.cover}`}>{piece.initials}</span>
                        <span>{piece.author}</span>
                      </div>
                      <div className="card-actions">
                        <button className={liked.includes(piece.id) ? "liked" : ""} onClick={() => toggleLiked(piece.id)}>
                          ♡ <span>{piece.likes + (liked.includes(piece.id) ? 1 : 0)}</span>
                        </button>
                        <button className={saved.includes(piece.id) ? "saved" : ""} onClick={() => toggleSaved(piece.id)}>
                          {saved.includes(piece.id) ? "◆" : "◇"} <span>{saved.includes(piece.id) ? "Saved" : "Save"}</span>
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {studioOpen && (
        <div className="modal-backdrop" onMouseDown={() => setStudioOpen(false)}>
          <form
            className="studio"
            onSubmit={publishDraft}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setStudioOpen(false)} aria-label="Close publishing studio">×</button>
            <p className="eyebrow">CREATOR STUDIO</p>
            <h2>Share something worth keeping.</h2>
            <div className="studio-format">
              {(["Story", "Poem", "Podcast"] as const).map((format) => (
                <button type="button" key={format} className={studioFormat === format ? "active" : ""} onClick={() => setStudioFormat(format)}>
                  {format}
                </button>
              ))}
            </div>
            <label>Title<input required value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} placeholder="A title for your piece" /></label>
            <label>Tags<input value={draftTags} onChange={(event) => setDraftTags(event.target.value)} placeholder="e.g. Fiction, Memory" /></label>
            {studioFormat === "Podcast" ? (
              <label className="file-field">Audio file<input type="file" accept="audio/*" /></label>
            ) : (
              <label>
                Writing
                <textarea
                  required
                  rows={7}
                  value={draftText}
                  onChange={(event) => setDraftText(event.target.value)}
                  placeholder="Begin where the quiet leads..."
                />
                <small className={studioWordCount > studioWordLimit ? "word-limit over" : "word-limit"}>
                  {studioWordCount} / {studioWordLimit} words
                </small>
              </label>
            )}
            <label className="file-field">Cover art <small>Optional</small><input type="file" accept="image/*" /></label>
            {publishError && <p className="studio-error" role="alert">{publishError}</p>}
            <button className="publish-button" type="submit" disabled={publishing}>
              {publishing ? "Publishing…" : "Publish to Inkwell"}
            </button>
          </form>
        </div>
      )}

      {accountOpen && (
        <div className="modal-backdrop" onMouseDown={() => setAccountOpen(false)}>
          <form
            className="account-modal"
            onSubmit={createAccount}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button type="button" className="modal-close" onClick={() => setAccountOpen(false)} aria-label="Close account dialog">×</button>
            <p className="eyebrow">CREATOR ACCOUNT</p>
            <h2>{signedInName ? `Welcome, ${signedInName}` : "Make a place for your words"}</h2>
            {signedInName ? (
              <>
                <p className="account-bio">{profileBio || "Independent writer on Inkwell."}</p>
                <div className="account-stats">
                  <span><strong>0</strong>Published</span>
                  <span><strong>{following.length}</strong>Following</span>
                  <span><strong>0</strong>Followers</span>
                </div>
                <Link className="account-message" href="/dashboard">
                  Open writer dashboard
                </Link>
                <button type="button" className="account-message" onClick={() => { setAccountOpen(false); setMessagesOpen(true); }}>
                  Open writer messages
                </button>
                <button type="button" className="signout-button" onClick={signOut}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <div className="auth-tabs">
                  <button type="button" className={authMode === "signup" ? "active" : ""} onClick={() => setAuthMode("signup")}>Create account</button>
                  <button type="button" className={authMode === "signin" ? "active" : ""} onClick={() => setAuthMode("signin")}>Sign in</button>
                </div>
                <p>{authMode === "signup" ? "Create a creator profile and join the Inkwell community." : "Sign in to your Inkwell account."}</p>
                <div className="auth-tabs">
                  <button type="button" className={authMethod === "email" ? "active" : ""} onClick={() => { setAuthMethod("email"); setOtpSent(false); setAuthError(""); }}>Email</button>
                  <button type="button" className={authMethod === "phone" ? "active" : ""} onClick={() => { setAuthMethod("phone"); setOtpSent(false); setAuthError(""); }}>Mobile</button>
                </div>
                {authMode === "signup" && (
                  <>
                    <label>Pen name<input required value={profileName} onChange={(event) => setProfileName(event.target.value)} placeholder="Your writer name" /></label>
                    <label>Short bio<textarea value={profileBio} onChange={(event) => setProfileBio(event.target.value)} rows={3} placeholder="What do you love to write?" /></label>
                  </>
                )}
                {authMethod === "email" ? (
                  <>
                    <label>Email<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label>
                    <label>Password<input required type="password" minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" /></label>
                  </>
                ) : otpSent ? (
                  <label>SMS code<input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={otp} onChange={(event) => setOtp(event.target.value)} placeholder="6-digit code" /></label>
                ) : (
                  <label>
                    Mobile number
                    <input required type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98765 43210 or 98765 43210" />
                    <small>India numbers can be entered with or without +91.</small>
                  </label>
                )}
                {authError && <p className="auth-error" role="alert">{authError}</p>}
                <button className="publish-button" type="submit">
                  {authMethod === "phone"
                    ? otpSent ? "Verify code" : "Send SMS code"
                    : authMode === "signup" ? "Create account" : "Sign in"}
                </button>
              </>
            )}

          </form>
        </div>
      )}

      {blogPost && (
        <div className="modal-backdrop" onMouseDown={() => setBlogPost(null)}>
          <article className="blog-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setBlogPost(null)} aria-label="Close article">×</button>
            <p className="eyebrow">{blogPost.category} · {blogPost.date}</p>
            <h2>{blogPost.title}</h2>
            <p className="blog-dek">{blogPost.excerpt}</p>
            {blogPost.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </article>
        </div>
      )}

      {messagesOpen && (
        <div className="modal-backdrop" onMouseDown={() => setMessagesOpen(false)}>
          <section className="messages-modal" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setMessagesOpen(false)} aria-label="Close messages">×</button>
            <p className="eyebrow">WRITER ROOM</p>
            <h2>Messages</h2>
            <div className="conversation">
              <span className="avatar sage">NB</span>
              <div><strong>Noor Bell</strong><p>I loved the way you described the morning light. Shall we exchange feedback?</p><small>Today, 10:42</small></div>
            </div>
            <form onSubmit={(event) => event.preventDefault()} className="message-form">
              <input aria-label="Message" placeholder="Write a message…" />
              <button type="submit">Send</button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
