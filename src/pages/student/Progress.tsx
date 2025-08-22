import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Target, 
  Calendar, 
  Clock, 
  Trophy, 
  BookOpen,
  Brain,
  Zap,
  Award,
  Star,
  ChevronUp,
  ChevronDown,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
  Download,
  RefreshCw,
  Flame,
  Medal,
  Users,
  CheckCircle
} from 'lucide-react';
import { AnimatedCard } from '@/components/ui/AnimatedCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

interface SkillProgress {
  skill: string;
  category: string;
  currentLevel: number;
  maxLevel: number;
  progress: number;
  totalPoints: number;
  recentActivity: number;
  icon: any;
  color: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  category: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: Date;
  progress?: number;
  maxProgress?: number;
}

interface StudyStreak {
  current: number;
  longest: number;
  thisWeek: number;
  lastActivity: Date;
}

interface PerformanceData {
  date: string;
  score: number;
  category: string;
  testsCompleted: number;
}

const skillsData: SkillProgress[] = [
  {
    skill: 'Logical Reasoning',
    category: 'Logic',
    currentLevel: 7,
    maxLevel: 10,
    progress: 75,
    totalPoints: 1250,
    recentActivity: 12,
    icon: Brain,
    color: 'from-purple-500 to-blue-500'
  },
  {
    skill: 'Mathematical Aptitude',
    category: 'Math',
    currentLevel: 6,
    maxLevel: 10,
    progress: 60,
    totalPoints: 980,
    recentActivity: 8,
    icon: Target,
    color: 'from-green-500 to-teal-500'
  },
  {
    skill: 'Verbal Reasoning',
    category: 'Verbal',
    currentLevel: 8,
    maxLevel: 10,
    progress: 85,
    totalPoints: 1456,
    recentActivity: 15,
    icon: BookOpen,
    color: 'from-orange-500 to-red-500'
  },
  {
    skill: 'Pattern Recognition',
    category: 'Visual',
    currentLevel: 5,
    maxLevel: 10,
    progress: 45,
    totalPoints: 720,
    recentActivity: 6,
    icon: Zap,
    color: 'from-pink-500 to-purple-500'
  },
  {
    skill: 'Speed & Accuracy',
    category: 'Performance',
    currentLevel: 6,
    maxLevel: 10,
    progress: 65,
    totalPoints: 890,
    recentActivity: 10,
    icon: Clock,
    color: 'from-blue-500 to-cyan-500'
  }
];

const achievements: Achievement[] = [
  {
    id: '1',
    title: 'First Steps',
    description: 'Complete your first test',
    icon: Star,
    category: 'Getting Started',
    rarity: 'common',
    unlockedAt: new Date('2024-01-01')
  },
  {
    id: '2',
    title: 'Speed Demon',
    description: 'Complete a test in under 10 minutes',
    icon: Zap,
    category: 'Performance',
    rarity: 'rare',
    unlockedAt: new Date('2024-01-05')
  },
  {
    id: '3',
    title: 'Perfect Score',
    description: 'Achieve 100% on any test',
    icon: Trophy,
    category: 'Excellence',
    rarity: 'epic'
  },
  {
    id: '4',
    title: 'Consistency King',
    description: 'Maintain a 7-day study streak',
    icon: Flame,
    category: 'Dedication',
    rarity: 'rare',
    unlockedAt: new Date('2024-01-10')
  },
  {
    id: '5',
    title: 'Logic Master',
    description: 'Reach level 10 in Logical Reasoning',
    icon: Brain,
    category: 'Mastery',
    rarity: 'legendary',
    progress: 7,
    maxProgress: 10
  },
  {
    id: '6',
    title: 'Math Wizard',
    description: 'Score 90%+ on 5 math tests',
    icon: Target,
    category: 'Subject Mastery',
    rarity: 'epic',
    progress: 3,
    maxProgress: 5
  }
];

const rarityColors = {
  common: 'from-gray-400 to-gray-600',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-600'
};

const performanceData: PerformanceData[] = [
  { date: '2024-01-01', score: 72, category: 'Logic', testsCompleted: 1 },
  { date: '2024-01-03', score: 78, category: 'Math', testsCompleted: 1 },
  { date: '2024-01-05', score: 85, category: 'Verbal', testsCompleted: 2 },
  { date: '2024-01-08', score: 80, category: 'Logic', testsCompleted: 1 },
  { date: '2024-01-10', score: 88, category: 'Math', testsCompleted: 1 },
  { date: '2024-01-12', score: 92, category: 'Verbal', testsCompleted: 1 },
  { date: '2024-01-15', score: 87, category: 'Logic', testsCompleted: 2 }
];

export default function Progress() {
  const { userData } = useAuth();
  const { toast } = useToast();
  
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(false);

  const studyStreak: StudyStreak = {
    current: 5,
    longest: 12,
    thisWeek: 5,
    lastActivity: new Date()
  };

  const calculateOverallProgress = () => {
    const totalProgress = skillsData.reduce((sum, skill) => sum + skill.progress, 0);
    return Math.round(totalProgress / skillsData.length);
  };

  const calculateTotalPoints = () => {
    return skillsData.reduce((sum, skill) => sum + skill.totalPoints, 0);
  };

  const getUnlockedAchievements = () => {
    return achievements.filter(achievement => achievement.unlockedAt);
  };

  const getProgressAchievements = () => {
    return achievements.filter(achievement => achievement.progress !== undefined);
  };

  const refreshData = async () => {
    setLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setLoading(false);
    toast({
      title: "Progress Updated",
      description: "Your latest progress data has been refreshed.",
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center py-8"
      >
        <h1 className="text-4xl font-bold gradient-text mb-4">Your Learning Journey</h1>
        <p className="text-muted-foreground text-lg">Track your progress and celebrate achievements</p>
      </motion.div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { title: "Overall Progress", value: `${calculateOverallProgress()}%`, change: "+5% this week", icon: TrendingUp, gradient: "from-primary to-secondary" },
          { title: "Total Points", value: calculateTotalPoints().toLocaleString(), change: "+250 this week", icon: Star, gradient: "from-secondary to-accent" },
          { title: "Study Streak", value: `${studyStreak.current} days`, change: `Best: ${studyStreak.longest} days`, icon: Flame, gradient: "from-accent to-primary" },
          { title: "Achievements", value: getUnlockedAchievements().length.toString(), change: `${achievements.length - getUnlockedAchievements().length} remaining`, icon: Trophy, gradient: "from-primary to-accent" }
        ].map((stat, index) => (
          <AnimatedCard key={stat.title} delay={index * 0.1} glow>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-sm text-muted-foreground mb-2">{stat.title}</p>
                <h3 className="text-3xl font-bold text-foreground mb-1">{stat.value}</h3>
                <p className="text-xs text-success font-medium">{stat.change}</p>
              </div>
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.gradient} flex items-center justify-center shadow-glow`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </motion.div>
            </div>
          </AnimatedCard>
        ))}
      </div>

      {/* Controls */}
      <AnimatedCard delay={0.5}>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <Calendar className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Logic">Logic</SelectItem>
                <SelectItem value="Math">Math</SelectItem>
                <SelectItem value="Verbal">Verbal</SelectItem>
                <SelectItem value="Visual">Visual</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={refreshData} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </AnimatedCard>

      {/* Main Content Tabs */}
      <Tabs defaultValue="skills" className="w-full">
        <TabsList className="grid w-full grid-cols-4 glass-card">
          <TabsTrigger value="skills" className="flex items-center space-x-2">
            <Brain className="w-4 h-4" />
            <span>Skills</span>
          </TabsTrigger>
          <TabsTrigger value="performance" className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Performance</span>
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex items-center space-x-2">
            <Trophy className="w-4 h-4" />
            <span>Achievements</span>
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center space-x-2">
            <Activity className="w-4 h-4" />
            <span>Analytics</span>
          </TabsTrigger>
        </TabsList>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-6">
          <AnimatedCard delay={0.6}>
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
              <Brain className="w-5 h-5 mr-2 text-primary" />
              Skill Development
            </h2>
            
            <div className="space-y-6">
              {skillsData.map((skill, index) => (
                <motion.div
                  key={skill.skill}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="p-6 rounded-lg bg-background-secondary border border-glass-border"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${skill.color} flex items-center justify-center`}>
                        <skill.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">{skill.skill}</h3>
                        <p className="text-sm text-muted-foreground">{skill.category}</p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-foreground">
                        Level {skill.currentLevel}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {skill.totalPoints.toLocaleString()} points
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-sm">
                      <span>Progress to Level {skill.currentLevel + 1}</span>
                      <span>{skill.progress}%</span>
                    </div>
                    <Progress value={skill.progress} className="h-2" />
                    <div className="flex justify-between items-center text-xs text-muted-foreground">
                      <span>Recent activity: +{skill.recentActivity} points</span>
                      <span>{skill.maxLevel - skill.currentLevel} levels remaining</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedCard>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Performance Chart */}
            <AnimatedCard delay={0.6}>
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
                <LineChart className="w-5 h-5 mr-2 text-primary" />
                Score Trends
              </h2>
              
              <div className="space-y-4">
                {performanceData.slice(-5).map((data, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded bg-background-secondary">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <div>
                        <div className="text-sm font-medium">{new Date(data.date).toLocaleDateString()}</div>
                        <div className="text-xs text-muted-foreground">{data.category}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-success">{data.score}%</div>
                      <div className="text-xs text-muted-foreground">{data.testsCompleted} test{data.testsCompleted > 1 ? 's' : ''}</div>
                    </div>
                  </div>
                ))}
              </div>
            </AnimatedCard>

            {/* Category Performance */}
            <AnimatedCard delay={0.7}>
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
                <PieChart className="w-5 h-5 mr-2 text-secondary" />
                Category Breakdown
              </h2>
              
              <div className="space-y-4">
                {['Logic', 'Math', 'Verbal', 'Visual'].map((category, index) => {
                  const categoryData = performanceData.filter(d => d.category === category);
                  const avgScore = categoryData.length > 0 
                    ? Math.round(categoryData.reduce((sum, d) => sum + d.score, 0) / categoryData.length)
                    : 0;
                  const totalTests = categoryData.reduce((sum, d) => sum + d.testsCompleted, 0);
                  
                  return (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">{category}</span>
                        <span className="text-sm text-muted-foreground">
                          {avgScore}% ({totalTests} tests)
                        </span>
                      </div>
                      <Progress value={avgScore} className="h-2" />
                    </div>
                  );
                })}
              </div>
            </AnimatedCard>
          </div>

          {/* Weekly Performance */}
          <AnimatedCard delay={0.8}>
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-accent" />
              This Week's Activity
            </h2>
            
            <div className="grid grid-cols-7 gap-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, index) => {
                const hasActivity = index < studyStreak.thisWeek;
                return (
                  <div key={day} className="text-center">
                    <div className="text-xs text-muted-foreground mb-2">{day}</div>
                    <div className={`w-full h-16 rounded-lg flex items-center justify-center ${
                      hasActivity 
                        ? 'bg-gradient-to-r from-success to-success/80 text-white' 
                        : 'bg-muted'
                    }`}>
                      {hasActivity && <CheckCircle className="w-6 h-6" />}
                    </div>
                  </div>
                );
              })}
            </div>
          </AnimatedCard>
        </TabsContent>

        {/* Achievements Tab */}
        <TabsContent value="achievements" className="space-y-6">
          {/* Unlocked Achievements */}
          <AnimatedCard delay={0.6}>
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
              <Medal className="w-5 h-5 mr-2 text-primary" />
              Unlocked Achievements ({getUnlockedAchievements().length})
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {getUnlockedAchievements().map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  className="p-4 rounded-lg bg-background-secondary border border-glass-border text-center"
                >
                  <div className={`w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-r ${rarityColors[achievement.rarity]} flex items-center justify-center`}>
                    <achievement.icon className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-bold text-foreground mb-1">{achievement.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{achievement.description}</p>
                  <Badge className={`bg-gradient-to-r ${rarityColors[achievement.rarity]} text-white`}>
                    {achievement.rarity}
                  </Badge>
                  {achievement.unlockedAt && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Unlocked {achievement.unlockedAt.toLocaleDateString()}
                    </p>
                  )}
                </motion.div>
              ))}
            </div>
          </AnimatedCard>

          {/* Progress Achievements */}
          <AnimatedCard delay={0.8}>
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
              <Target className="w-5 h-5 mr-2 text-secondary" />
              In Progress ({getProgressAchievements().length})
            </h2>
            
            <div className="space-y-4">
              {getProgressAchievements().map((achievement, index) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.9 + index * 0.1 }}
                  className="p-4 rounded-lg bg-background-secondary border border-glass-border"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-12 h-12 rounded-lg bg-gradient-to-r ${rarityColors[achievement.rarity]} flex items-center justify-center opacity-60`}>
                        <achievement.icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{achievement.title}</h3>
                        <p className="text-sm text-muted-foreground">{achievement.description}</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {achievement.rarity}
                    </Badge>
                  </div>
                  
                  {achievement.progress !== undefined && achievement.maxProgress && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{achievement.progress}/{achievement.maxProgress}</span>
                      </div>
                      <Progress 
                        value={(achievement.progress / achievement.maxProgress) * 100} 
                        className="h-2" 
                      />
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </AnimatedCard>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Study Patterns */}
            <AnimatedCard delay={0.6}>
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-primary" />
                Study Patterns
              </h2>
              
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 rounded bg-background-secondary">
                  <span>Most Active Day</span>
                  <span className="font-medium">Wednesday</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded bg-background-secondary">
                  <span>Average Session</span>
                  <span className="font-medium">25 minutes</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded bg-background-secondary">
                  <span>Preferred Time</span>
                  <span className="font-medium">Evening (6-8 PM)</span>
                </div>
                <div className="flex justify-between items-center p-3 rounded bg-background-secondary">
                  <span>Weekly Goal</span>
                  <span className="font-medium text-success">120% Complete</span>
                </div>
              </div>
            </AnimatedCard>

            {/* Strengths & Improvements */}
            <AnimatedCard delay={0.7}>
              <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-secondary" />
                Insights
              </h2>
              
              <div className="space-y-4">
                <div className="p-3 rounded bg-success/10 border border-success/20">
                  <div className="flex items-center space-x-2 mb-1">
                    <ChevronUp className="w-4 h-4 text-success" />
                    <span className="font-medium text-success">Strengths</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Excellent performance in Verbal Reasoning. Consistent improvement in Logic.
                  </p>
                </div>
                
                <div className="p-3 rounded bg-warning/10 border border-warning/20">
                  <div className="flex items-center space-x-2 mb-1">
                    <Target className="w-4 h-4 text-warning" />
                    <span className="font-medium text-warning">Focus Areas</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Pattern Recognition needs attention. Consider more practice in Visual problems.
                  </p>
                </div>
                
                <div className="p-3 rounded bg-primary/10 border border-primary/20">
                  <div className="flex items-center space-x-2 mb-1">
                    <Star className="w-4 h-4 text-primary" />
                    <span className="font-medium text-primary">Recommendations</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Try the Pattern Matching mini-game to improve visual skills.
                  </p>
                </div>
              </div>
            </AnimatedCard>
          </div>

          {/* Goal Progress */}
          <AnimatedCard delay={0.8}>
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">
              <Target className="w-5 h-5 mr-2 text-accent" />
              Monthly Goals
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { goal: 'Complete 10 Tests', current: 7, target: 10, color: 'primary' },
                { goal: 'Achieve 85% Avg Score', current: 82, target: 85, color: 'secondary' },
                { goal: 'Maintain 14-day Streak', current: 5, target: 14, color: 'accent' }
              ].map((goal, index) => (
                <div key={index} className="text-center">
                  <h3 className="font-medium mb-3">{goal.goal}</h3>
                  <div className="relative w-24 h-24 mx-auto mb-2">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        className="text-muted"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${2 * Math.PI * 40 * (1 - goal.current / goal.target)}`}
                        className={`text-${goal.color}`}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold">
                        {Math.round((goal.current / goal.target) * 100)}%
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {goal.current} / {goal.target}
                  </p>
                </div>
              ))}
            </div>
          </AnimatedCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}
