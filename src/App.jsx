import React, { useState, useMemo, useEffect } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Database,
  User,
  Smile,
  Frown,
  Activity,
  AlertCircle,
  ArrowRight,
  Code,
} from 'lucide-react';

// Map to your actual CSV column names (from header row)
const CSV_COLUMN_MAP = {
  username: 'User',      // from your header
  sentiment: 'Sentiment',
  text: 'Text',
  platform: 'Platform',  // optional
};

// --- Helper: parse CSV/TSV text into rows of columns ---
function parseTable(text) {
  const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (!lines.length) return [];

  // Detect delimiter: tab or comma
  const firstLine = lines[0];
  const delimiter = firstLine.includes('\t') ? '\t' : ',';

  return lines.map(line =>
    line
      .split(delimiter)
      .map(cell => cell.trim())
  );
}

// --- Small UI components ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl shadow-sm border border-slate-200 ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, variant = "neutral" }) => {
  const styles = {
    neutral: "bg-slate-100 text-slate-700",
    success: "bg-emerald-100 text-emerald-700",
    danger: "bg-rose-100 text-rose-700",
    blue: "bg-blue-100 text-blue-700",
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[variant]}`}>
      {children}
    </span>
  );
};

const MetricBox = ({ title, value, subtext, icon: Icon, colorClass }) => (
  <Card className="p-6 flex items-start space-x-4">
    <div className={`p-3 rounded-lg ${colorClass} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${colorClass.replace('bg-', 'text-')}`} />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
      <p className="text-xs text-slate-400 mt-1">{subtext}</p>
    </div>
  </Card>
);

// --- StarRocks SQL Documentation Component ---

const StarRocksGuide = () => (
  <div className="space-y-6">
    <div className="bg-slate-900 text-slate-50 rounded-lg p-6 font-mono text-sm overflow-x-auto">
      <h3 className="text-emerald-400 font-bold mb-4 text-base flex items-center">
        <Database className="w-4 h-4 mr-2" /> StarRocks Schema &amp; Queries
      </h3>

      <div className="mb-6">
        <p className="text-slate-400 mb-2">// 1. Create the table in StarRocks</p>
        <span className="text-purple-400">CREATE TABLE</span> sentiment_analysis (<br />
        &nbsp;&nbsp;timestamp <span className="text-yellow-300">DATETIME</span>,<br />
        &nbsp;&nbsp;user_id <span className="text-yellow-300">VARCHAR</span>(255),<br />
        &nbsp;&nbsp;text_content <span className="text-yellow-300">STRING</span>,<br />
        &nbsp;&nbsp;sentiment <span className="text-yellow-300">VARCHAR</span>(50),<br />
        &nbsp;&nbsp;platform <span className="text-yellow-300">VARCHAR</span>(50),<br />
        &nbsp;&nbsp;country <span className="text-yellow-300">VARCHAR</span>(50)<br />
        ) <span className="text-purple-400">ENGINE</span>=OLAP<br />
        <span className="text-purple-400">PRIMARY KEY</span>(timestamp, user_id)<br />
        <span className="text-purple-400">DISTRIBUTED BY HASH</span>(user_id) <span className="text-purple-400">BUCKETS</span> 8;<br />
      </div>

      <div className="mb-6">
        <p className="text-slate-400 mb-2">// 2. Query for Satisfaction &amp; Complaints (Real-time)</p>
        <span className="text-purple-400">SELECT</span> <br />
        &nbsp;&nbsp;user_id,<br />
        &nbsp;&nbsp;<span className="text-blue-400">COUNT</span>(*) as total_posts,<br />
        &nbsp;&nbsp;<span className="text-blue-400">SUM</span>(
        <span className="text-purple-400">CASE WHEN</span> lower(sentiment) <span className="text-purple-400">IN</span> ('positive', 'happy', 'joy')
        <span className="text-purple-400"> THEN</span> 1 <span className="text-purple-400">ELSE</span> 0 <span className="text-purple-400">END</span>
        ) * 100.0 / <span className="text-blue-400">COUNT</span>(*) as satisfaction_pct,<br />
        &nbsp;&nbsp;<span className="text-blue-400">SUM</span>(
        <span className="text-purple-400">CASE WHEN</span> lower(sentiment) <span className="text-purple-400">IN</span> ('negative', 'sad', 'anger')
        <span className="text-purple-400"> THEN</span> 1 <span className="text-purple-400">ELSE</span> 0 <span className="text-purple-400">END</span>
        ) * 100.0 / <span className="text-blue-400">COUNT</span>(*) as complaint_pct<br />
        <span className="text-purple-400">FROM</span> sentiment_analysis<br />
        <span className="text-purple-400">WHERE</span> user_id = <span className="text-green-300">'User123'</span><br />
        <span className="text-purple-400">GROUP BY</span> user_id;
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card className="p-4 border-l-4 border-l-blue-500">
        <h4 className="font-bold text-slate-800 mb-2 flex items-center">
          <Activity className="w-4 h-4 mr-2 text-blue-500" />
          Why StarRocks?
        </h4>
        <p className="text-sm text-slate-600">
          For a production app with millions of sentiment records, standard databases might be slow.
          StarRocks uses <span className="font-semibold">MPP (Massively Parallel Processing)</span> to calculate these
          percentages across billions of rows in sub-second time.
        </p>
      </Card>

      <Card className="p-4 border-l-4 border-l-emerald-500">
        <h4 className="font-bold text-slate-800 mb-2 flex items-center">
          <ArrowRight className="w-4 h-4 mr-2 text-emerald-500" />
          Real-time Updates
        </h4>
        <p className="text-sm text-slate-600">
          StarRocks supports real-time stream loading. As soon as a user tweets or posts, the Satisfaction
          Score on this dashboard can update instantly without needing a nightly batch job.
        </p>
      </Card>
    </div>
  </div>
);

// --- Main Application ---

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState('');
  const [loading, setLoading] = useState(true);

  // Load TSV/CSV from /public/sentimentdataset.csv on app start
  useEffect(() => {
    const loadCsv = async () => {
      try {
        const res = await fetch('/sentimentdataset.csv');
        if (!res.ok) {
          console.error('Failed to fetch CSV:', res.status, res.statusText);
          setLoading(false);
          return;
        }

        const text = await res.text();
        const rows = parseTable(text);
        if (!rows.length) {
          console.error('CSV has no rows');
          setLoading(false);
          return;
        }

        const headerRow = rows[0];
        console.log('Header row:', headerRow);

        const headersLower = headerRow.map(h => h.trim().toLowerCase());
        console.log('headersLower:', headersLower);

        // helper: get column index by header name from CSV_COLUMN_MAP
        const getIndex = (colName) => {
          if (!colName) return -1;
          const target = colName.trim().toLowerCase();
          return headersLower.indexOf(target);   // exact match
        };

        const userIndex = getIndex(CSV_COLUMN_MAP.username);
        const sentimentIndex = getIndex(CSV_COLUMN_MAP.sentiment);
        const textIndex = getIndex(CSV_COLUMN_MAP.text);
        const platformIndex = getIndex(CSV_COLUMN_MAP.platform);

        console.log(
          'userIndex:', userIndex,
          'sentimentIndex:', sentimentIndex,
          'textIndex:', textIndex,
          'platformIndex:', platformIndex
        );

        if (userIndex === -1 || sentimentIndex === -1) {
          alert("Could not find USER or SENTIMENT column. Check CSV_COLUMN_MAP and your CSV header row.");
          setLoading(false);
          return;
        }

        const parsedData = rows.slice(1).map(cols => {
          const user = cols[userIndex];
          if (!user) return null;

          return {
            User: (cols[userIndex] || '').trim(),
            Sentiment: (cols[sentimentIndex] || '').trim(),
            Text: textIndex !== -1 ? (cols[textIndex] || '') : '',
            Platform: platformIndex !== -1 ? (cols[platformIndex] || 'Unknown') : 'Unknown',
          };
        }).filter(Boolean);

        console.log('First few parsed rows:', parsedData.slice(0, 5));

        setData(parsedData);

        const uniqueUsers = [...new Set(parsedData.map(d => d.User))]
          .filter(Boolean)
          .sort();

        console.log('Unique users:', uniqueUsers);

        setUsers(uniqueUsers);
        if (uniqueUsers.length > 0) {
          setSelectedUser(uniqueUsers[0]);
        }
      } catch (err) {
        console.error('Error loading CSV:', err);
      } finally {
        setLoading(false);
      }
    };

    loadCsv();
  }, []);

  // --- Metrics Calculation Engine ---
  const stats = useMemo(() => {
    if (!selectedUser || data.length === 0) return null;

    const userPosts = data.filter(d => d.User === selectedUser);
    const total = userPosts.length;

    const positiveKeywords = [
      'positive', 'happiness', 'happy', 'joy', 'joyful', 'festivejoy',
      'love', 'amusement', 'enjoyment', 'admiration', 'affection',
      'awe', 'calm', 'calmness', 'excitement', 'zest', 'kind', 'kindness',
      'pride', 'proud', 'elation', 'euphoria', 'contentment', 'serenity',
      'gratitude', 'grateful', 'blessed', 'satisfaction', 'accomplishment',
      'success', 'optimism', 'hope', 'hopeful', 'empowerment', 'inspired',
      'inspiration', 'motivation', 'enthusiasm', 'playful', 'playfuljoy',
      'free-spirited', 'friendship', 'positivity', 'triumph', 'heartwarming',
      'wonder', 'wonderment', 'magic', 'exploration', 'adventure', 'thrill',
      'thrilling', 'vibrancy', 'mesmerizing', 'creativity', 'creative',
      'radiance', 'rejuvenation', 'freedom', 'resilience', 'spark', 'marvel',
      'harmony', 'coziness', 'joyfulreunion', 'engagement', 'touched',
      'celebration', 'ecstasy', 'elegance', 'colorful', 'iconic', 'connection',
      'joy in baking', 'winter magic', "nature's beauty", 'celestial wonder',
      'culinary adventure', "ocean's freedom", 'culinaryodyssey',
    ];

    const negativeKeywords = [
      'negative', 'anger', 'angry', 'fear', 'fearful',
      'sad', 'sadness', 'disgust', 'disappointed',
      'bitter', 'bitterness', 'shame',
      'despair', 'grief', 'heartbreak', 'heartache',
      'lonely', 'loneliness', 'betrayal',
      'suffering', 'emotionalstorm', 'isolation',
      'regret', 'resentment', 'envy', 'envious',
      'jealous', 'jealousy', 'frustration', 'frustrated',
      'boredom', 'anxiety', 'anxious', 'intimidation',
      'helpless', 'helplessness', 'ruins', 'desolation',
      'loss', 'lost', 'sorrow', 'darkness', 'desperation',
      'desperate', 'pressure', 'obstacle', 'challenge',
      'tired', 'exhaustion', 'hate', 'bad', 'worst',
    ];

    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount = 0;

    userPosts.forEach(post => {
      const s = (post.Sentiment || '').toLowerCase().trim();

      if (!s) {
        neutralCount++;
        return;
      }

      if (positiveKeywords.some(k => s.includes(k))) {
        positiveCount++;
      } else if (negativeKeywords.some(k => s.includes(k))) {
        negativeCount++;
      } else {
        neutralCount++;
      }
    });

    return {
      total,
      satisfaction: total ? Math.round((positiveCount / total) * 100) : 0,
      complains: total ? Math.round((negativeCount / total) * 100) : 0,
      neutral: total ? Math.round((neutralCount / total) * 100) : 0,
      breakdown: [
        { name: 'Satisfaction', value: positiveCount, color: '#10b981' }, // Emerald 500
        { name: 'Complaints', value: negativeCount, color: '#f43f5e' },   // Rose 500
        { name: 'Neutral / Other', value: neutralCount, color: '#94a3b8' }, // Slate 400
      ],
      recentPosts: userPosts.slice(0, 5),
    };
  }, [selectedUser, data]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center mr-3">
                <Database className="text-white w-6 h-6" />
              </div>
              Sentiment Analytics
            </h1>
            {/* <p className="text-slate-500 mt-2 ml-1">Powered by StarRocks Architecture</p> */}
          </div>

          <div className="flex bg-white p-1 rounded-lg border border-slate-200 mt-4 md:mt-0 shadow-sm">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('starrocks')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center ${
                activeTab === 'starrocks'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Code className="w-4 h-4 mr-2" />
              Backend Logic
            </button>
          </div>
        </header>

        {activeTab === 'dashboard' ? (
          <div className="space-y-6">
            {/* Control Bar */}
            <Card className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex items-center space-x-4 w-full md:w-auto">
                <div className="relative w-full md:w-auto">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <select
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full md:w-64 appearance-none"
                  >
                    {users.length === 0 ? (
                      <option value="">No users found</option>
                    ) : (
                      users.map(u => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <Badge variant="blue">
                  {stats ? stats.total : 0} Posts Analyzed
                </Badge>
              </div>

              <div className="flex items-center space-x-3 w-full md:w-auto justify-between md:justify-end">
                <span className="text-xs text-slate-400 uppercase tracking-wide font-semibold">
                  Data Source
                </span>
                <span className="px-4 py-2 border border-slate-200 rounded-lg bg-slate-50 text-xs text-slate-600">
                  sentimentdataset.csv (bundled)
                </span>
              </div>
            </Card>

            {loading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" />
              </div>
            ) : stats ? (
              <>
                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <MetricBox
                    title="User Satisfaction"
                    value={`${stats.satisfaction}%`}
                    subtext="Based on positive sentiment indicators"
                    icon={Smile}
                    colorClass="bg-emerald-500"
                  />
                  <MetricBox
                    title="User Complaints"
                    value={`${stats.complains}%`}
                    subtext="Based on negative sentiment indicators"
                    icon={Frown}
                    colorClass="bg-rose-500"
                  />
                </div>

                {/* Charts & Details */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Sentiment Distribution */}
                  <Card className="p-6 col-span-1 lg:col-span-1">
                    <h3 className="font-bold text-slate-800 mb-6">
                      Sentiment Distribution
                    </h3>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={stats.breakdown}
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {stats.breakdown.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  {/* Recent Activity Feed */}
                  <Card className="p-0 col-span-1 lg:col-span-2 overflow-hidden">
                    <div className="p-6 border-b border-slate-100">
                      <h3 className="font-bold text-slate-800">
                        Recent Activity for {selectedUser}
                      </h3>
                    </div>
                    <div className="bg-slate-50 p-6 h-64 overflow-y-auto space-y-3">
                      {stats.recentPosts.map((post, idx) => (
                        <div
                          key={idx}
                          className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex items-start space-x-3"
                        >
                          <div
                            className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                              (post.Sentiment || '').toLowerCase().includes('positive')
                                ? 'bg-emerald-500'
                                : (post.Sentiment || '').toLowerCase().includes('negative')
                                ? 'bg-rose-500'
                                : 'bg-slate-400'
                            }`}
                          />
                          <div className="flex-1">
                            <p className="text-sm text-slate-700">
                              {(post.Text || '').replace(/"/g, '')}
                            </p>
                            <div className="flex items-center mt-2 space-x-2">
                              <span className="text-xs font-semibold text-slate-400">
                                {post.Platform}
                              </span>
                              <span className="text-xs text-slate-300">•</span>
                              <span className="text-xs text-slate-400">
                                {post.Sentiment}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No data found for this user.</p>
              </div>
            )}
          </div>
        ) : (
          <StarRocksGuide />
        )}
      </div>
    </div>
  );
};

export default App;
