// Civilization Command Centers — organizes every feature into logical command centers.
import {
  User, Crown, Building2, Map as MapIcon, Globe, TrendingUp, Gavel, DollarSign,
  Landmark, Briefcase, Car, Factory, Zap, Cpu, Brain, GraduationCap, HeartPulse,
  Compass, MessageCircle, Palette, Trophy, Leaf, Shield, Activity, Network,
  BarChart3, Settings, Users, Vote, Swords, FlaskConical, Newspaper, Hammer,
  Truck, Rocket,
} from 'lucide-react';

// color = tailwind classes for icon/accent
export const commandCenters = [
  {
    id: 'player', name: 'Player Command', icon: User, color: 'text-purple-400', page: 'PlayerManagement',
    blurb: 'Your character, skills, reputation & career.',
    items: [
      { name: 'Profile', page: 'PlayerManagement' }, { name: 'Skills', page: 'Skills' },
      { name: 'Reputation', page: 'Reputation' }, { name: 'Performance', page: 'Performance' },
      { name: 'Earnings', page: 'Earnings' }, { name: 'Strategy', page: 'Strategy' },
    ],
    features: ['Character Profile', 'Skills', 'Reputation', 'Achievements', 'Career Timeline', 'Inventory', 'Daily Objectives', 'Personal Analytics'],
  },
  {
    id: 'empire', name: 'Empire', icon: Crown, color: 'text-amber-400', page: 'EmpireCommand',
    blurb: 'Holdings, leadership & global influence.',
    items: [
      { name: 'Empire Command', page: 'EmpireCommand' }, { name: 'Leadership Office', page: 'LeadershipOffice' },
      { name: 'Property Market', page: 'PropertyMarket' }, { name: 'Elections', page: 'Elections' },
    ],
    features: ['Overview', 'Holdings', 'Subsidiaries', 'Executive Board', 'Influence Map', 'Corporate Timeline'],
  },
  {
    id: 'business', name: 'Business', icon: Building2, color: 'text-cyan-400', page: 'Enterprises',
    blurb: 'Companies, factories, supply chains & workforce.',
    items: [
      { name: 'Enterprises', page: 'Enterprises' }, { name: 'Base Management', page: 'BaseManagement' },
      { name: 'Items Center', page: 'ItemsCenter' }, { name: 'Production', page: 'ProductionManagement' },
      { name: 'Supply Network', page: 'SupplyChainNetwork' }, { name: 'Crafting', page: 'Crafting' },
    ],
    features: ['Companies', 'Factories', 'Warehouses', 'Supply Chain', 'Manufacturing', 'Workforce', 'Product Lines'],
  },
  {
    id: 'city', name: 'City', icon: MapIcon, color: 'text-emerald-400', page: 'CityCommand',
    blurb: 'Population, infrastructure & districts.',
    items: [
      { name: 'City Command', page: 'CityCommand' }, { name: 'Crime Map', page: 'CrimeMap' },
      { name: 'Territories', page: 'Territories' }, { name: 'Territory Control', page: 'TerritoryControl' },
    ],
    features: ['Population', 'Housing', 'Utilities', 'Public Transit', 'Roads', 'Construction Pipeline'],
  },
  {
    id: 'world', name: 'World', icon: Globe, color: 'text-blue-400', page: 'CivilizationIntel',
    blurb: 'Planet, regions, trade routes & history.',
    items: [
      { name: 'Civilization Intel', page: 'CivilizationIntel' }, { name: 'World Events', page: 'WorldEvents' },
      { name: 'Event Director', page: 'WorldEventDirector' }, { name: 'World Tick', page: 'WorldTickMonitor' },
      { name: 'Universal Economy', page: 'UniversalEconomy' },
    ],
    features: ['Planet Map', 'Regions', 'Trade Routes', 'Resources', 'Historical Timeline', 'World Rankings'],
  },
  {
    id: 'economy', name: 'Economy', icon: TrendingUp, color: 'text-green-400', page: 'MacroEconomics',
    blurb: 'Indicators, cycles, inflation & balance.',
    items: [
      { name: 'Macro Economics', page: 'MacroEconomics' }, { name: 'City Trends', page: 'Trends' },
      { name: 'Currency Exchange', page: 'CurrencyExchange' }, { name: 'Money Laundering', page: 'MoneyLaundering' },
    ],
    features: ['Economic Indicators', 'Market Cycles', 'Inflation', 'Supply & Demand', 'Ecosystem Balance'],
  },
  {
    id: 'markets', name: 'Markets', icon: Gavel, color: 'text-orange-400', page: 'CommodityMarket',
    blurb: 'Buy, sell, auctions & contracts.',
    items: [
      { name: 'Commodity Market', page: 'CommodityMarket' }, { name: 'Black Market', page: 'BlackMarket' },
      { name: 'Trading', page: 'Trading' }, { name: 'P2P Trading', page: 'P2PTrading' }, { name: 'Auction', page: 'Auction' },
    ],
    features: ['Buy', 'Sell', 'Auctions', 'Contracts', 'Resources', 'Vehicles'],
  },
  {
    id: 'finance', name: 'Finance', icon: DollarSign, color: 'text-emerald-400', page: 'PayrollManagement',
    blurb: 'Cash flow, budgets, treasury & risk.',
    items: [{ name: 'Payroll', page: 'PayrollManagement' }, { name: 'Earnings', page: 'Earnings' }],
    features: ['Income Statement', 'Cash Flow', 'Budget Planner', 'Treasury', 'Loan Center', 'Financial Risk'],
  },
  {
    id: 'banking', name: 'Banking', icon: Landmark, color: 'text-cyan-400', page: 'UniversalEconomy',
    blurb: 'Accounts, credit, loans & wallets.',
    items: [{ name: 'Universal Economy', page: 'UniversalEconomy' }, { name: 'Currency Exchange', page: 'CurrencyExchange' }],
    features: ['Checking', 'Savings', 'Credit', 'Business Loans', 'Interest Rates', 'Digital Wallet'],
  },
  {
    id: 'investments', name: 'Investments', icon: Briefcase, color: 'text-indigo-400', page: 'Earnings',
    blurb: 'Portfolio, forecasts & capital allocation.',
    items: [{ name: 'Earnings', page: 'Earnings' }, { name: 'Property Market', page: 'PropertyMarket' }],
    features: ['Portfolio', 'Forecasts', 'Capital Allocation', 'Dividends', 'Investment Risk'],
  },
  {
    id: 'realestate', name: 'Real Estate', icon: Building2, color: 'text-amber-400', page: 'PropertyMarket',
    blurb: 'Holdings, valuation, ROI & expansion.',
    items: [{ name: 'Property Market', page: 'PropertyMarket' }],
    features: ['Holdings', 'Market Value', 'ROI Analytics', 'Expansion', 'Rentals'],
  },
  {
    id: 'transport', name: 'Transportation', icon: Car, color: 'text-cyan-400', page: 'FleetManagement',
    blurb: 'Fleet, routes, cargo & distribution.',
    items: [{ name: 'Fleet Management', page: 'FleetManagement' }, { name: 'Garage', page: 'Garage' }],
    features: ['Fleet', 'Delivery Routes', 'Air Cargo', 'Ocean Freight', 'Distribution Centers'],
  },
  {
    id: 'industry', name: 'Industry', icon: Factory, color: 'text-orange-400', page: 'ProductionManagement',
    blurb: 'Manufacturing, automation & product lines.',
    items: [{ name: 'Production', page: 'ProductionManagement' }, { name: 'Crafting', page: 'Crafting' }, { name: 'Supply Network', page: 'SupplyChainNetwork' }],
    features: ['Manufacturing', 'Automation', 'Supply Chain', 'Product Lines', 'Quality Control'],
  },
  {
    id: 'energy', name: 'Energy', icon: Zap, color: 'text-yellow-400', page: 'MacroEconomics',
    blurb: 'Power grid, output & renewables.',
    items: [{ name: 'Macro Economics', page: 'MacroEconomics' }],
    features: ['Power Grid', 'Energy Output', 'Renewables', 'Consumption', 'Infrastructure'],
  },
  {
    id: 'technology', name: 'Technology', icon: Cpu, color: 'text-purple-400', page: 'CrewTechTree',
    blurb: 'Computing, cloud, quantum & cybersecurity.',
    items: [{ name: 'Crew Tech Tree', page: 'CrewTechTree' }, { name: 'AI Systems', page: 'AIManagement' }, { name: 'Metaverse', page: 'Metaverse' }],
    features: ['Computing', 'Cloud Systems', 'Networking', 'Quantum Research', 'Satellites', 'Cybersecurity'],
  },
  {
    id: 'research', name: 'Research', icon: FlaskConical, color: 'text-violet-400', page: 'CompetitorEngine',
    blurb: 'Labs, patents, innovation & materials.',
    items: [{ name: 'Competitor Engine', page: 'CompetitorEngine' }, { name: 'Competitor Intel', page: 'CompetitorIntel' }],
    features: ['Laboratories', 'Patents', 'Innovation Tree', 'AI Research', 'Materials', 'Medical Research'],
  },
  {
    id: 'education', name: 'Education', icon: GraduationCap, color: 'text-blue-400', page: 'CareerPaths',
    blurb: 'Career paths, skills & certifications.',
    items: [{ name: 'Career Paths', page: 'CareerPaths' }, { name: 'Careers', page: 'Employment' }],
    features: ['Career Paths', 'Skill Training', 'Certifications', 'Universities', 'Curriculum'],
  },
  {
    id: 'healthcare', name: 'Healthcare', icon: HeartPulse, color: 'text-rose-400', page: 'Performance',
    blurb: 'Wellness, performance & facilities.',
    items: [{ name: 'Performance', page: 'Performance' }],
    features: ['Wellness', 'Performance Metrics', 'Recovery', 'Medical Facilities'],
  },
  {
    id: 'tourism', name: 'Tourism', icon: Compass, color: 'text-teal-400', page: 'Trends',
    blurb: 'Destinations, hospitality & attractions.',
    items: [{ name: 'City Trends', page: 'Trends' }],
    features: ['Destinations', 'Hospitality', 'Attractions', 'Tourism Revenue'],
  },
  {
    id: 'media', name: 'Media', icon: Newspaper, color: 'text-cyan-400', page: 'Messages',
    blurb: 'News feed, broadcasts & press.',
    items: [{ name: 'Messages', page: 'Messages' }],
    features: ['News Feed', 'Broadcasts', 'Press Releases', 'Announcements'],
  },
  {
    id: 'culture', name: 'Culture', icon: Palette, color: 'text-pink-400', page: 'Reputation',
    blurb: 'Reputation, influence & heritage.',
    items: [{ name: 'Reputation', page: 'Reputation' }, { name: 'Leaderboard', page: 'SeasonalLeaderboard' }],
    features: ['Reputation', 'Influence', 'Heritage', 'Cultural Events'],
  },
  {
    id: 'sports', name: 'Sports', icon: Trophy, color: 'text-orange-400', page: 'SeasonalLeaderboard',
    blurb: 'Rankings, tournaments & leagues.',
    items: [{ name: 'Seasonal Leaderboard', page: 'SeasonalLeaderboard' }],
    features: ['Rankings', 'Tournaments', 'Leagues', 'Hall of Fame'],
  },
  {
    id: 'environment', name: 'Environment', icon: Leaf, color: 'text-green-400', page: 'Trends',
    blurb: 'Climate, resources & sustainability.',
    items: [{ name: 'City Trends', page: 'Trends' }, { name: 'Macro Economics', page: 'MacroEconomics' }],
    features: ['Climate', 'Resources', 'Sustainability', 'Pollution', 'Conservation'],
  },
  {
    id: 'security', name: 'Security', icon: Shield, color: 'text-red-400', page: 'EnforcementCenter',
    blurb: 'Enforcement, combat, audits & defense.',
    items: [
      { name: 'Enforcement Center', page: 'EnforcementCenter' }, { name: 'Contract Hits', page: 'ContractHits' },
      { name: 'Street Combat', page: 'DirectCombat' }, { name: 'Combat Arena', page: 'Combat' },
      { name: 'Investigations', page: 'Investigations' },
    ],
    features: ['Identity', 'Permissions', 'Audit Logs', 'Fraud Alerts', 'Organization Defense'],
  },
  {
    id: 'communications', name: 'Communications', icon: MessageCircle, color: 'text-cyan-400', page: 'Embassy',
    blurb: 'Chat, news, announcements & mail.',
    items: [{ name: 'Embassy', page: 'Embassy' }, { name: 'Messages', page: 'Messages' }],
    features: ['Global Chat', 'Trade Chat', 'News Feed', 'Announcements', 'Mail'],
  },
  {
    id: 'analytics', name: 'Analytics', icon: BarChart3, color: 'text-indigo-400', page: 'TransparencyPlatform',
    blurb: 'Live dashboards, heat maps & rankings.',
    items: [{ name: 'Transparency Platform', page: 'TransparencyPlatform' }, { name: 'City Trends', page: 'Trends' }, { name: 'Performance', page: 'Performance' }],
    features: ['Live Dashboard', 'Revenue Analytics', 'Population', 'Heat Maps', 'Rankings', 'Infrastructure Health'],
  },
  {
    id: 'governance', name: 'Governance', icon: Landmark, color: 'text-purple-400', page: 'Governance',
    blurb: 'Policies, budgets, public services.',
    items: [{ name: 'Governance', page: 'Governance' }, { name: 'Embassy', page: 'Embassy' }, { name: 'Leadership Office', page: 'LeadershipOffice' }, { name: 'Elections', page: 'Elections' }],
    features: ['Policies', 'Budgets', 'Public Services', 'Strategic Initiatives', 'Public Satisfaction'],
  },
  {
    id: 'logistics', name: 'Logistics', icon: Truck, color: 'text-amber-400', page: 'SupplyChainNetwork',
    blurb: 'Shipping, warehouses & distribution.',
    items: [{ name: 'Supply Network', page: 'SupplyChainNetwork' }, { name: 'Fleet Management', page: 'FleetManagement' }],
    features: ['Shipping', 'Warehouses', 'Fleet', 'Customs', 'Supply Analytics'],
  },
  {
    id: 'marketplace', name: 'Marketplace', icon: Gavel, color: 'text-orange-400', page: 'BlackMarket',
    blurb: 'Buy, sell, auctions & equipment.',
    items: [{ name: 'Black Market', page: 'BlackMarket' }, { name: 'Trading', page: 'Trading' }, { name: 'P2P Trading', page: 'P2PTrading' }, { name: 'Auction', page: 'Auction' }, { name: 'Currency Exchange', page: 'CurrencyExchange' }],
    features: ['Buy', 'Sell', 'Auctions', 'Contracts', 'Equipment', 'Property'],
  },
  {
    id: 'ai', name: 'AI Command', icon: Brain, color: 'text-purple-400', page: 'MissionDirector',
    blurb: 'Advisors, planners, forecasting & reports.',
    items: [{ name: 'Mission Director', page: 'MissionDirector' }, { name: 'Event Director', page: 'WorldEventDirector' }, { name: 'AI Systems', page: 'AIManagement' }, { name: 'Competitor Engine', page: 'CompetitorEngine' }],
    features: ['AI Advisor', 'AI Planner', 'Forecasting', 'Market Analysis', 'Optimization', 'AI Reports'],
  },
  {
    id: 'crew', name: 'Crew', icon: Users, color: 'text-cyan-400', page: 'Crew',
    blurb: 'Members, tech tree, shifts & payroll.',
    items: [{ name: 'Crew', page: 'Crew' }, { name: 'Crew Tech Tree', page: 'CrewTechTree' }, { name: 'Crew Performance', page: 'CrewPerformance' }, { name: 'Shift Management', page: 'ShiftManagement' }, { name: 'Payroll', page: 'PayrollManagement' }, { name: 'Syndicates', page: 'Syndicates' }],
    features: ['Members', 'Tech Tree', 'Performance', 'Shifts', 'Payroll', 'Recruitment'],
  },
  {
    id: 'space', name: 'Space & Megaprojects', icon: Rocket, color: 'text-blue-400', page: 'CivilizationIntel',
    blurb: 'Endgame: space development & megaprojects.',
    items: [{ name: 'Civilization Intel', page: 'CivilizationIntel' }, { name: 'Universal Economy', page: 'UniversalEconomy' }],
    features: ['Space Development', 'Megaproject Coordination', 'Global Infrastructure', 'Legacy Dashboard', 'AI Observatory'],
  },
  {
    id: 'settings', name: 'System', icon: Settings, color: 'text-gray-400', page: 'Settings',
    blurb: 'Account, security, preferences & help.',
    items: [{ name: 'Settings', page: 'Settings' }, { name: 'Getting Started', page: 'GettingStarted' }, { name: 'Game Guide', page: 'GameDocumentation' }],
    features: ['Account', 'Security', 'Preferences', 'Devices', 'Audit Logs', 'Help & Guides'],
  },
];

export const allCenterPages = commandCenters.flatMap((c) => c.items.map((i) => i.page));