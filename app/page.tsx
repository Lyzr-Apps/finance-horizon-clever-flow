'use client'

import { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Loader2,
  Home as HomeIcon,
  Receipt,
  PieChart,
  CreditCard,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Search,
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  Send,
  Wallet,
  ShoppingCart,
  Coffee,
  Car,
  Film,
  Phone,
  Zap,
  Shield,
  Target,
  BookOpen,
  ArrowUpRight,
  ArrowDownRight,
  Bell,
  Filter
} from 'lucide-react'

// TypeScript Interfaces from Test Responses
interface BudgetSummary {
  total_budget: number
  total_spent: number
  total_remaining: number
  utilization_percentage: number
}

interface CategoryBreakdown {
  category: string
  budget_limit?: number
  amount_spent?: number
  amount_remaining?: number
  utilization_percentage?: number
  alert_level?: string
  amount?: number
  percentage?: number
  transaction_count?: number
  trend?: string
}

interface BudgetAlert {
  category: string
  message: string
  severity: string
}

interface BudgetGuardianResponse {
  budget_summary: BudgetSummary
  category_breakdown: CategoryBreakdown[]
  alerts: BudgetAlert[]
  recommendations: string[]
}

interface FlaggedTransaction {
  transaction_id: string
  date: string
  amount: number
  merchant: string
  location: string
  risk_score: number
  risk_level: string
  anomaly_type: string[]
  reason: string
}

interface PatternAnalysis {
  unusual_locations: number
  unusual_amounts: number
  unusual_frequency: number
  unusual_merchants: number
}

interface FraudRecommendation {
  action: string
  priority: string
}

interface FraudSentinelResponse {
  overall_risk_level: string
  transactions_analyzed: number
  suspicious_transactions: number
  flagged_transactions: FlaggedTransaction[]
  pattern_analysis: PatternAnalysis
  recommendations: FraudRecommendation[]
}

interface SpendingSummary {
  total_spending: number
  average_daily_spending: number
  transaction_count: number
  unique_merchants: number
}

interface TopMerchant {
  merchant: string
  total_spent: number
  transaction_count: number
}

interface InsightsGeneratorResponse {
  spending_summary: SpendingSummary
  category_breakdown: CategoryBreakdown[]
  top_merchants: TopMerchant[]
  insights: string[]
  recommendations: string[]
}

interface UpcomingBill {
  bill_id: string
  payee: string
  amount: number
  due_date: string
  days_until_due: number
  status: string
  category: string
  auto_pay_enabled: boolean
}

interface PaymentSchedule {
  total_bills: number
  total_amount_due: number
  bills_due_this_week: number
  bills_due_this_month: number
}

interface Reminder {
  bill_id: string
  payee: string
  reminder_type: string
  message: string
  urgency: string
}

interface BillReminderResponse {
  upcoming_bills: UpcomingBill[]
  payment_schedule: PaymentSchedule
  reminders: Reminder[]
  recommendations?: string[]
}

interface FinancialHealthScore {
  overall_score: number
  rating: string
  factors: {
    category: string
    score: number
    status: string
  }[]
}

interface PersonalizedTip {
  category: string
  tip: string
  difficulty: string
  potential_impact: string
  action_steps: string[]
}

interface EducationalContent {
  topic: string
  content: string
  learning_level: string
  resources: string[]
}

interface SavingsProgress {
  current_savings: number
  savings_goal: number
  progress_percentage: number
  projected_goal_date: string
  monthly_savings_rate: number
}

interface FinancialCoachResponse {
  financial_health_score: FinancialHealthScore
  personalized_tips: PersonalizedTip[]
  educational_content: EducationalContent[]
  savings_progress: SavingsProgress
}

// Mock Transaction Data
interface Transaction {
  id: string
  merchant: string
  amount: number
  category: string
  date: string
  location: string
}

const mockTransactions: Transaction[] = [
  { id: 'T1', merchant: 'Whole Foods Market', amount: -45.32, category: 'Food', date: '2026-02-05', location: 'New York' },
  { id: 'T2', merchant: 'Shell Gas Station', amount: -52.00, category: 'Transport', date: '2026-02-05', location: 'New York' },
  { id: 'T3', merchant: 'Netflix Subscription', amount: -15.99, category: 'Entertainment', date: '2026-02-04', location: 'Online' },
  { id: 'T4', merchant: 'Amazon.com', amount: -89.97, category: 'Shopping', date: '2026-02-04', location: 'Online' },
  { id: 'T5', merchant: 'Starbucks Coffee', amount: -6.45, category: 'Food', date: '2026-02-03', location: 'New York' },
  { id: 'T6', merchant: 'Uber Ride', amount: -24.50, category: 'Transport', date: '2026-02-03', location: 'New York' },
  { id: 'T7', merchant: 'Target Store', amount: -127.83, category: 'Shopping', date: '2026-02-02', location: 'New York' },
  { id: 'T8', merchant: 'Monthly Salary', amount: 4500.00, category: 'Income', date: '2026-02-01', location: 'Direct Deposit' },
  { id: 'T9', merchant: 'Restaurant Dining', amount: -78.25, category: 'Food', date: '2026-01-31', location: 'New York' },
  { id: 'T10', merchant: 'Electric Company', amount: -120.00, category: 'Utilities', date: '2026-01-30', location: 'New York' },
]

// Agent IDs
const AGENT_IDS = {
  budgetGuardian: '6985a4983b50e9c8d7d7e917',
  fraudSentinel: '6985a4ae8ce1fc653cfdee8f',
  insightsGenerator: '6985a4c58ce1fc653cfdee92',
  billReminder: '6985a4e0f7f7d3ffa5d86680',
  financialCoach: '6985a4fb3b50e9c8d7d7e91c'
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<'home' | 'transactions' | 'budget' | 'payments' | 'help'>('home')
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  // Agent Response States
  const [budgetData, setBudgetData] = useState<BudgetGuardianResponse | null>(null)
  const [fraudData, setFraudData] = useState<FraudSentinelResponse | null>(null)
  const [insightsData, setInsightsData] = useState<InsightsGeneratorResponse | null>(null)
  const [billData, setBillData] = useState<BillReminderResponse | null>(null)
  const [coachData, setCoachData] = useState<FinancialCoachResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Category Icon Mapping
  const getCategoryIcon = (category: string) => {
    const icons: Record<string, any> = {
      'Food': Coffee,
      'Dining': Coffee,
      'Transport': Car,
      'Transportation': Car,
      'Shopping': ShoppingCart,
      'Entertainment': Film,
      'Utilities': Zap,
      'Housing': HomeIcon,
      'Credit': CreditCard,
      'Income': DollarSign,
    }
    const Icon = icons[category] || Wallet
    return <Icon className="w-5 h-5" />
  }

  // Agent Call Functions
  const handleGenerateReport = async () => {
    setLoading(true)
    setError(null)
    try {
      const message = `Generate a spending report for my last 30 days: $1200 on dining, $800 on transportation, $450 on shopping, $200 on entertainment. Last month was $800 dining, $750 transport, $500 shopping, $150 entertainment.`
      const result = await callAIAgent(message, AGENT_IDS.insightsGenerator)

      if (result.success && result.response.status === 'success') {
        setInsightsData(result.response.result as InsightsGeneratorResponse)
      } else {
        setError('Failed to generate insights report')
      }
    } catch (err) {
      setError('Error calling Insights Generator agent')
    } finally {
      setLoading(false)
    }
  }

  const handleAnalyzeTransactions = async () => {
    setLoading(true)
    setError(null)
    try {
      const message = `Analyze these transactions: $45 grocery store in New York on Monday, $1500 electronics store in Los Angeles same day, $89.99 unfamiliar merchant in Miami next day, $12 coffee shop in New York today.`
      const result = await callAIAgent(message, AGENT_IDS.fraudSentinel)

      if (result.success && result.response.status === 'success') {
        setFraudData(result.response.result as FraudSentinelResponse)
      } else {
        setError('Failed to analyze transactions')
      }
    } catch (err) {
      setError('Error calling Fraud Sentinel agent')
    } finally {
      setLoading(false)
    }
  }

  const handleCheckBudget = async () => {
    setLoading(true)
    setError(null)
    try {
      const message = `I have a $500 food budget and spent $460 so far this month. Also have $1000 transportation budget with $850 spent. Check my budget status.`
      const result = await callAIAgent(message, AGENT_IDS.budgetGuardian)

      if (result.success && result.response.status === 'success') {
        setBudgetData(result.response.result as BudgetGuardianResponse)
      } else {
        setError('Failed to check budget status')
      }
    } catch (err) {
      setError('Error calling Budget Guardian agent')
    } finally {
      setLoading(false)
    }
  }

  const handleSetReminder = async () => {
    setLoading(true)
    setError(null)
    try {
      const message = `Set reminders for: Rent $1800 due March 1st, Electric $120 due March 5th, Internet $80 due March 10th, Credit Card $450 due March 15th. Current balance is $3500.`
      const result = await callAIAgent(message, AGENT_IDS.billReminder)

      if (result.success && result.response.status === 'success') {
        setBillData(result.response.result as BillReminderResponse)
      } else {
        setError('Failed to set bill reminders')
      }
    } catch (err) {
      setError('Error calling Bill Reminder agent')
    } finally {
      setLoading(false)
    }
  }

  const handleGetFinancialTips = async () => {
    setLoading(true)
    setError(null)
    try {
      const message = `I'm spending $1200/month on dining out, have $5000 in savings, making $4500/month, and want to save for a $15000 emergency fund. Give me financial tips.`
      const result = await callAIAgent(message, AGENT_IDS.financialCoach)

      if (result.success && result.response.status === 'success') {
        setCoachData(result.response.result as FinancialCoachResponse)
      } else {
        setError('Failed to get financial tips')
      }
    } catch (err) {
      setError('Error calling Financial Coach agent')
    } finally {
      setLoading(false)
    }
  }

  // Filtered transactions
  const filteredTransactions = mockTransactions.filter(t =>
    t.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1a2744] to-[#2d3f5f] text-white py-6 px-4 shadow-lg">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-[#00a86b]" />
            <h1 className="text-2xl font-bold">SecureBank</h1>
          </div>
          <p className="text-gray-300 text-sm mt-1">Personal Financial Management</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 pb-24">
        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            <span>{error}</span>
          </div>
        )}

        {/* Home Tab */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            {/* Total Balance Card */}
            <Card className="bg-gradient-to-br from-[#00a86b] to-[#00c97a] text-white shadow-lg">
              <CardHeader>
                <CardTitle className="text-white text-lg">Total Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold">$12,847.62</span>
                  <div className="flex items-center gap-1 text-green-100">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm">+2.4%</span>
                  </div>
                </div>
                <p className="text-green-100 text-sm mt-2">Available Balance</p>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Quick Actions</h2>
              <div className="grid grid-cols-3 gap-3">
                <button className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Send className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Transfer</span>
                </button>
                <button className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CreditCard className="w-6 h-6 text-green-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Pay Bill</span>
                </button>
                <button className="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium text-gray-700">Deposit</span>
                </button>
              </div>
            </div>

            {/* Budget Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800">Budget Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Food</span>
                      <span className="text-gray-800 font-medium">$460 / $500</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Transportation</span>
                      <span className="text-gray-800 font-medium">$850 / $1000</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-orange-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Shopping</span>
                      <span className="text-gray-800 font-medium">$340 / $600</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-green-500 h-2 rounded-full" style={{ width: '57%' }}></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Bills */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Upcoming Bills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">Rent</p>
                      <p className="text-sm text-gray-500">Due in 8 days</p>
                    </div>
                    <span className="text-lg font-semibold text-gray-800">$1,800</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">Electric</p>
                      <p className="text-sm text-gray-500">Due in 12 days</p>
                    </div>
                    <span className="text-lg font-semibold text-gray-800">$120</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-800">Internet</p>
                      <p className="text-sm text-gray-500">Due in 17 days</p>
                    </div>
                    <span className="text-lg font-semibold text-gray-800">$80</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generate Report Button */}
            <Button
              onClick={handleGenerateReport}
              disabled={loading}
              className="w-full bg-[#00a86b] hover:bg-[#008f5b] text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Generating Report...
                </>
              ) : (
                <>
                  <PieChart className="mr-2 h-5 w-5" />
                  Generate Financial Report
                </>
              )}
            </Button>

            {/* Insights Display */}
            {insightsData && (
              <Card className="border-2 border-[#00a86b]">
                <CardHeader>
                  <CardTitle className="text-[#1a2744] flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-[#00a86b]" />
                    Financial Insights Report
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Spending Summary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Total Spending</p>
                      <p className="text-2xl font-bold text-gray-800">${insightsData.spending_summary.total_spending}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Daily Average</p>
                      <p className="text-2xl font-bold text-gray-800">${insightsData.spending_summary.average_daily_spending.toFixed(2)}</p>
                    </div>
                  </div>

                  {/* Category Breakdown */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Category Breakdown</h3>
                    <div className="space-y-2">
                      {insightsData.category_breakdown.map((cat, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                              {getCategoryIcon(cat.category)}
                            </div>
                            <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-800">${cat.amount}</p>
                            <p className="text-xs text-gray-500">{cat.percentage?.toFixed(1)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Merchants */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Top Merchants</h3>
                    <div className="space-y-2">
                      {insightsData.top_merchants.map((merchant, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                          <span className="text-sm text-gray-700">{merchant.merchant}</span>
                          <span className="font-semibold text-gray-800">${merchant.total_spent}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Insights */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Key Insights</h3>
                    <div className="space-y-2">
                      {insightsData.insights.map((insight, idx) => (
                        <div key={idx} className="flex items-start gap-2 bg-blue-50 p-3 rounded-lg">
                          <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{insight}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Recommendations</h3>
                    <div className="space-y-2">
                      {insightsData.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start gap-2 bg-green-50 p-3 rounded-lg">
                          <Target className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="Search transactions..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button variant="outline" size="icon">
                    <Filter className="w-5 h-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Transaction List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800">Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredTransactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          transaction.amount > 0 ? 'bg-green-100' : 'bg-gray-200'
                        }`}>
                          {getCategoryIcon(transaction.category)}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{transaction.merchant}</p>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500">{transaction.category}</span>
                            <span className="text-xs text-gray-400">•</span>
                            <span className="text-xs text-gray-500">{transaction.date}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`font-semibold ${
                        transaction.amount > 0 ? 'text-green-600' : 'text-gray-800'
                      }`}>
                        {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Analyze Button */}
            <Button
              onClick={handleAnalyzeTransactions}
              disabled={loading}
              className="w-full bg-[#1a2744] hover:bg-[#2d3f5f] text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Analyzing Transactions...
                </>
              ) : (
                <>
                  <Shield className="mr-2 h-5 w-5" />
                  Analyze Transactions for Fraud
                </>
              )}
            </Button>

            {/* Fraud Analysis Display */}
            {fraudData && (
              <Card className="border-2 border-red-500">
                <CardHeader>
                  <CardTitle className="text-[#1a2744] flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-500" />
                    Fraud Analysis Report
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Overall Risk */}
                  <div className={`p-4 rounded-lg ${
                    fraudData.overall_risk_level === 'high' ? 'bg-red-50 border border-red-200' :
                    fraudData.overall_risk_level === 'medium' ? 'bg-yellow-50 border border-yellow-200' :
                    'bg-green-50 border border-green-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">Overall Risk Level</span>
                      <span className={`text-lg font-bold uppercase ${
                        fraudData.overall_risk_level === 'high' ? 'text-red-600' :
                        fraudData.overall_risk_level === 'medium' ? 'text-yellow-600' :
                        'text-green-600'
                      }`}>
                        {fraudData.overall_risk_level}
                      </span>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      {fraudData.suspicious_transactions} of {fraudData.transactions_analyzed} transactions flagged
                    </div>
                  </div>

                  {/* Flagged Transactions */}
                  {fraudData.flagged_transactions.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-3">Flagged Transactions</h3>
                      <div className="space-y-3">
                        {fraudData.flagged_transactions.map((txn, idx) => (
                          <div key={idx} className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-semibold text-gray-800">{txn.merchant}</p>
                                <p className="text-sm text-gray-600">{txn.location} • {txn.date}</p>
                              </div>
                              <span className="font-bold text-gray-800">${txn.amount}</span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <span className={`text-xs px-2 py-1 rounded font-semibold ${
                                txn.risk_level === 'high' ? 'bg-red-200 text-red-800' :
                                txn.risk_level === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                                'bg-orange-200 text-orange-800'
                              }`}>
                                Risk Score: {txn.risk_score}
                              </span>
                              {txn.anomaly_type.map((type, i) => (
                                <span key={i} className="text-xs px-2 py-1 rounded bg-gray-200 text-gray-700">
                                  {type.replace('_', ' ')}
                                </span>
                              ))}
                            </div>
                            <p className="text-sm text-gray-700">{txn.reason}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Pattern Analysis */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Pattern Analysis</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Unusual Locations</p>
                        <p className="text-xl font-bold text-gray-800">{fraudData.pattern_analysis.unusual_locations}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Unusual Amounts</p>
                        <p className="text-xl font-bold text-gray-800">{fraudData.pattern_analysis.unusual_amounts}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Unusual Frequency</p>
                        <p className="text-xl font-bold text-gray-800">{fraudData.pattern_analysis.unusual_frequency}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Unusual Merchants</p>
                        <p className="text-xl font-bold text-gray-800">{fraudData.pattern_analysis.unusual_merchants}</p>
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Recommended Actions</h3>
                    <div className="space-y-2">
                      {fraudData.recommendations.map((rec, idx) => (
                        <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg ${
                          rec.priority === 'urgent' ? 'bg-red-50 border border-red-200' :
                          rec.priority === 'high' ? 'bg-orange-50 border border-orange-200' :
                          'bg-yellow-50 border border-yellow-200'
                        }`}>
                          <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                            rec.priority === 'urgent' ? 'text-red-600' :
                            rec.priority === 'high' ? 'text-orange-600' :
                            'text-yellow-600'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{rec.action}</p>
                            <span className="text-xs text-gray-500 uppercase font-semibold">Priority: {rec.priority}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Budget Tab */}
        {activeTab === 'budget' && (
          <div className="space-y-6">
            {/* Monthly Overview */}
            <Card className="bg-gradient-to-br from-purple-600 to-purple-700 text-white">
              <CardHeader>
                <CardTitle className="text-white">February Budget</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-purple-200 text-sm">Budget Used</p>
                    <p className="text-3xl font-bold">$1,310</p>
                    <p className="text-purple-200 text-sm mt-1">of $1,500</p>
                  </div>
                  <div className="text-right">
                    <div className="w-24 h-24 rounded-full border-8 border-purple-300 flex items-center justify-center">
                      <span className="text-2xl font-bold">87%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Category Budget Cards */}
            <div>
              <h2 className="text-lg font-semibold text-gray-800 mb-3">Category Budgets</h2>
              <div className="grid grid-cols-2 gap-4">
                {/* Food */}
                <Card className="border-l-4 border-yellow-500">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Coffee className="w-5 h-5 text-yellow-600" />
                      <span className="font-semibold text-gray-800">Food</span>
                    </div>
                    <div className="relative w-16 h-16 mx-auto mb-2">
                      <svg className="transform -rotate-90 w-16 h-16">
                        <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#eab308"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${92 * 1.76} ${100 * 1.76}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-800">92%</span>
                      </div>
                    </div>
                    <p className="text-center text-sm text-gray-600">$460 / $500</p>
                    <p className="text-center text-xs text-yellow-600 font-semibold mt-1">Warning</p>
                  </CardContent>
                </Card>

                {/* Transport */}
                <Card className="border-l-4 border-orange-500">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Car className="w-5 h-5 text-orange-600" />
                      <span className="font-semibold text-gray-800">Transport</span>
                    </div>
                    <div className="relative w-16 h-16 mx-auto mb-2">
                      <svg className="transform -rotate-90 w-16 h-16">
                        <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#f97316"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${85 * 1.76} ${100 * 1.76}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-800">85%</span>
                      </div>
                    </div>
                    <p className="text-center text-sm text-gray-600">$850 / $1,000</p>
                    <p className="text-center text-xs text-orange-600 font-semibold mt-1">Warning</p>
                  </CardContent>
                </Card>

                {/* Shopping */}
                <Card className="border-l-4 border-green-500">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <ShoppingCart className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-gray-800">Shopping</span>
                    </div>
                    <div className="relative w-16 h-16 mx-auto mb-2">
                      <svg className="transform -rotate-90 w-16 h-16">
                        <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#22c55e"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${57 * 1.76} ${100 * 1.76}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-800">57%</span>
                      </div>
                    </div>
                    <p className="text-center text-sm text-gray-600">$340 / $600</p>
                    <p className="text-center text-xs text-green-600 font-semibold mt-1">On Track</p>
                  </CardContent>
                </Card>

                {/* Entertainment */}
                <Card className="border-l-4 border-blue-500">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Film className="w-5 h-5 text-blue-600" />
                      <span className="font-semibold text-gray-800">Entertainment</span>
                    </div>
                    <div className="relative w-16 h-16 mx-auto mb-2">
                      <svg className="transform -rotate-90 w-16 h-16">
                        <circle cx="32" cy="32" r="28" stroke="#e5e7eb" strokeWidth="6" fill="none" />
                        <circle
                          cx="32"
                          cy="32"
                          r="28"
                          stroke="#3b82f6"
                          strokeWidth="6"
                          fill="none"
                          strokeDasharray={`${45 * 1.76} ${100 * 1.76}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-bold text-gray-800">45%</span>
                      </div>
                    </div>
                    <p className="text-center text-sm text-gray-600">$135 / $300</p>
                    <p className="text-center text-xs text-blue-600 font-semibold mt-1">Good</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Check Budget Button */}
            <Button
              onClick={handleCheckBudget}
              disabled={loading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Checking Budget...
                </>
              ) : (
                <>
                  <PieChart className="mr-2 h-5 w-5" />
                  Check Budget Status
                </>
              )}
            </Button>

            {/* Budget Analysis Display */}
            {budgetData && (
              <Card className="border-2 border-purple-500">
                <CardHeader>
                  <CardTitle className="text-[#1a2744] flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-purple-500" />
                    Budget Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Budget Summary */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Total Budget</p>
                      <p className="text-2xl font-bold text-gray-800">${budgetData.budget_summary.total_budget}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Total Spent</p>
                      <p className="text-2xl font-bold text-gray-800">${budgetData.budget_summary.total_spent}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Remaining</p>
                      <p className="text-2xl font-bold text-gray-800">${budgetData.budget_summary.total_remaining}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Utilization</p>
                      <p className="text-2xl font-bold text-gray-800">{budgetData.budget_summary.utilization_percentage.toFixed(1)}%</p>
                    </div>
                  </div>

                  {/* Category Breakdown */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Category Details</h3>
                    <div className="space-y-3">
                      {budgetData.category_breakdown.map((cat, idx) => (
                        <div key={idx} className={`p-4 rounded-lg border-l-4 ${
                          cat.alert_level === 'warning' ? 'bg-yellow-50 border-yellow-500' :
                          cat.alert_level === 'danger' ? 'bg-red-50 border-red-500' :
                          'bg-green-50 border-green-500'
                        }`}>
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold text-gray-800">{cat.category}</span>
                            <span className={`text-xs px-2 py-1 rounded font-semibold ${
                              cat.alert_level === 'warning' ? 'bg-yellow-200 text-yellow-800' :
                              cat.alert_level === 'danger' ? 'bg-red-200 text-red-800' :
                              'bg-green-200 text-green-800'
                            }`}>
                              {cat.utilization_percentage}% Used
                            </span>
                          </div>
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Spent: ${cat.amount_spent}</span>
                            <span>Remaining: ${cat.amount_remaining}</span>
                          </div>
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                cat.alert_level === 'warning' ? 'bg-yellow-500' :
                                cat.alert_level === 'danger' ? 'bg-red-500' :
                                'bg-green-500'
                              }`}
                              style={{ width: `${cat.utilization_percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Alerts */}
                  {budgetData.alerts.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Budget Alerts</h3>
                      <div className="space-y-2">
                        {budgetData.alerts.map((alert, idx) => (
                          <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg ${
                            alert.severity === 'warning' ? 'bg-yellow-50 border border-yellow-200' :
                            alert.severity === 'danger' ? 'bg-red-50 border border-red-200' :
                            'bg-blue-50 border border-blue-200'
                          }`}>
                            <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                              alert.severity === 'warning' ? 'text-yellow-600' :
                              alert.severity === 'danger' ? 'text-red-600' :
                              'text-blue-600'
                            }`} />
                            <div>
                              <p className="font-semibold text-gray-800">{alert.category}</p>
                              <p className="text-sm text-gray-700">{alert.message}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Recommendations */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Recommendations</h3>
                    <div className="space-y-2">
                      {budgetData.recommendations.map((rec, idx) => (
                        <div key={idx} className="flex items-start gap-2 bg-green-50 p-3 rounded-lg border border-green-200">
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <p className="text-sm text-gray-700">{rec}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && (
          <div className="space-y-6">
            {/* Payment Schedule Summary */}
            <Card className="bg-gradient-to-br from-orange-600 to-orange-700 text-white">
              <CardHeader>
                <CardTitle className="text-white">Payment Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-orange-200 text-sm">Total Bills</p>
                    <p className="text-3xl font-bold">4</p>
                  </div>
                  <div>
                    <p className="text-orange-200 text-sm">Total Amount Due</p>
                    <p className="text-3xl font-bold">$2,450</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Bills List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Upcoming Bills
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <HomeIcon className="w-5 h-5 text-red-600" />
                          <p className="font-semibold text-gray-800">Rent</p>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Due: March 1st</p>
                        <p className="text-xs text-red-600 font-semibold mt-1">Due in 8 days</p>
                      </div>
                      <span className="text-xl font-bold text-gray-800">$1,800</span>
                    </div>
                  </div>

                  <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <Zap className="w-5 h-5 text-yellow-600" />
                          <p className="font-semibold text-gray-800">Electric</p>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Due: March 5th</p>
                        <p className="text-xs text-yellow-600 font-semibold mt-1">Due in 12 days</p>
                      </div>
                      <span className="text-xl font-bold text-gray-800">$120</span>
                    </div>
                  </div>

                  <div className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <Phone className="w-5 h-5 text-blue-600" />
                          <p className="font-semibold text-gray-800">Internet</p>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Due: March 10th</p>
                        <p className="text-xs text-blue-600 font-semibold mt-1">Due in 17 days</p>
                      </div>
                      <span className="text-xl font-bold text-gray-800">$80</span>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 bg-green-50 p-4 rounded-r-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-green-600" />
                          <p className="font-semibold text-gray-800">Credit Card</p>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">Due: March 15th</p>
                        <p className="text-xs text-green-600 font-semibold mt-1">Due in 22 days</p>
                      </div>
                      <span className="text-xl font-bold text-gray-800">$450</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Set Reminder Button */}
            <Button
              onClick={handleSetReminder}
              disabled={loading}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Setting Reminders...
                </>
              ) : (
                <>
                  <Bell className="mr-2 h-5 w-5" />
                  Set Payment Reminders
                </>
              )}
            </Button>

            {/* Bill Reminder Display */}
            {billData && (
              <Card className="border-2 border-orange-500">
                <CardHeader>
                  <CardTitle className="text-[#1a2744] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-orange-500" />
                    Payment Reminders Set
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Payment Schedule */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Bills This Week</p>
                      <p className="text-2xl font-bold text-gray-800">{billData.payment_schedule.bills_due_this_week}</p>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Bills This Month</p>
                      <p className="text-2xl font-bold text-gray-800">{billData.payment_schedule.bills_due_this_month}</p>
                    </div>
                  </div>

                  {/* Reminders */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Active Reminders</h3>
                    <div className="space-y-2">
                      {billData.reminders.map((reminder, idx) => (
                        <div key={idx} className={`flex items-start gap-2 p-3 rounded-lg border ${
                          reminder.urgency === 'high' ? 'bg-red-50 border-red-200' :
                          reminder.urgency === 'medium' ? 'bg-yellow-50 border-yellow-200' :
                          'bg-blue-50 border-blue-200'
                        }`}>
                          <Bell className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                            reminder.urgency === 'high' ? 'text-red-600' :
                            reminder.urgency === 'medium' ? 'text-yellow-600' :
                            'text-blue-600'
                          }`} />
                          <div className="flex-1">
                            <div className="flex justify-between items-start">
                              <p className="font-semibold text-gray-800">{reminder.payee}</p>
                              <span className={`text-xs px-2 py-1 rounded font-semibold uppercase ${
                                reminder.urgency === 'high' ? 'bg-red-200 text-red-800' :
                                reminder.urgency === 'medium' ? 'bg-yellow-200 text-yellow-800' :
                                'bg-blue-200 text-blue-800'
                              }`}>
                                {reminder.urgency}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 mt-1">{reminder.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Upcoming Bills */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Bill Details</h3>
                    <div className="space-y-2">
                      {billData.upcoming_bills.map((bill, idx) => (
                        <div key={idx} className="bg-gray-50 p-3 rounded-lg">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-semibold text-gray-800">{bill.payee}</p>
                              <p className="text-sm text-gray-600">{bill.category}</p>
                              <p className="text-xs text-gray-500 mt-1">Due: {bill.due_date} ({bill.days_until_due} days)</p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-gray-800">${bill.amount}</p>
                              <span className={`text-xs px-2 py-1 rounded ${
                                bill.status === 'due_soon' ? 'bg-red-100 text-red-700' :
                                'bg-blue-100 text-blue-700'
                              }`}>
                                {bill.status.replace('_', ' ')}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommendations */}
                  {billData.recommendations && billData.recommendations.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Recommendations</h3>
                      <div className="space-y-2">
                        {billData.recommendations.map((rec, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-green-50 p-3 rounded-lg border border-green-200">
                            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                            <p className="text-sm text-gray-700">{rec}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Help Tab */}
        {activeTab === 'help' && (
          <div className="space-y-6">
            {/* Financial Health Score */}
            <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white">
              <CardHeader>
                <CardTitle className="text-white">Financial Health Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl font-bold">70</span>
                      <span className="text-2xl text-green-200">/100</span>
                    </div>
                    <p className="text-green-200 text-lg mt-1">Fair</p>
                  </div>
                  <div className="w-24 h-24 rounded-full border-8 border-green-300 flex items-center justify-center">
                    <Target className="w-12 h-12 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Health Factors */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800">Health Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Spending Management</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-3/5 h-2 bg-yellow-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-800 w-8">60</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Savings Discipline</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-3/4 h-2 bg-green-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-800 w-8">75</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Income Allocation</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 h-2 bg-gray-200 rounded-full">
                        <div className="w-2/3 h-2 bg-yellow-500 rounded-full"></div>
                      </div>
                      <span className="text-sm font-semibold text-gray-800 w-8">65</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Savings Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="text-gray-800 flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Emergency Fund Goal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Current Savings</span>
                    <span className="font-bold text-gray-800">$5,000</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Goal</span>
                    <span className="font-bold text-gray-800">$15,000</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-[#00a86b] h-3 rounded-full" style={{ width: '33.33%' }}></div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">33.33% Complete</span>
                    <span className="text-gray-600">Monthly: $500</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Get Tips Button */}
            <Button
              onClick={handleGetFinancialTips}
              disabled={loading}
              className="w-full bg-[#00a86b] hover:bg-[#008f5b] text-white py-6 text-lg font-semibold"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Getting Financial Tips...
                </>
              ) : (
                <>
                  <BookOpen className="mr-2 h-5 w-5" />
                  Get Personalized Financial Tips
                </>
              )}
            </Button>

            {/* Financial Coach Display */}
            {coachData && (
              <Card className="border-2 border-[#00a86b]">
                <CardHeader>
                  <CardTitle className="text-[#1a2744] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#00a86b]" />
                    Financial Coaching
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Health Score Detail */}
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-gray-800">Overall Health Score</span>
                      <span className="text-3xl font-bold text-green-700">{coachData.financial_health_score.overall_score}</span>
                    </div>
                    <span className="text-sm px-3 py-1 bg-green-200 text-green-800 rounded-full font-semibold">
                      {coachData.financial_health_score.rating.toUpperCase()}
                    </span>
                  </div>

                  {/* Spending Analysis */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Your Profile</h3>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="font-semibold text-blue-900 mb-2">
                        {coachData.spending_analysis?.spending_personality || 'Social Spender'}
                      </p>
                      <div className="space-y-2">
                        <div>
                          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Strengths</p>
                          {coachData.spending_analysis?.strengths?.map((strength, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                              <CheckCircle className="w-4 h-4 text-green-600" />
                              <span>{strength}</span>
                            </div>
                          ))}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-gray-600 uppercase mb-1">Areas for Improvement</p>
                          {coachData.spending_analysis?.areas_for_improvement?.map((area, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-gray-700">
                              <AlertTriangle className="w-4 h-4 text-yellow-600" />
                              <span>{area}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Personalized Tips */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Personalized Tips</h3>
                    <div className="space-y-3">
                      {coachData.personalized_tips.map((tip, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-white">
                          <div className="flex items-start justify-between mb-2">
                            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded font-semibold">
                              {tip.category}
                            </span>
                            <div className="flex gap-2">
                              <span className={`text-xs px-2 py-1 rounded ${
                                tip.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                                tip.difficulty === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {tip.difficulty}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                tip.potential_impact === 'high' ? 'bg-green-100 text-green-700' :
                                tip.potential_impact === 'medium' ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {tip.potential_impact} impact
                              </span>
                            </div>
                          </div>
                          <p className="text-gray-800 font-medium mb-3">{tip.tip}</p>
                          <div>
                            <p className="text-xs font-semibold text-gray-600 uppercase mb-2">Action Steps:</p>
                            <div className="space-y-1">
                              {tip.action_steps.map((step, stepIdx) => (
                                <div key={stepIdx} className="flex items-start gap-2">
                                  <span className="text-[#00a86b] font-bold text-sm">{stepIdx + 1}.</span>
                                  <p className="text-sm text-gray-700">{step}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Educational Content */}
                  {coachData.educational_content && coachData.educational_content.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-gray-800 mb-2">Learning Resources</h3>
                      <div className="space-y-3">
                        {coachData.educational_content.map((content, idx) => (
                          <div key={idx} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <BookOpen className="w-5 h-5 text-indigo-600" />
                              <span className="font-semibold text-gray-800">{content.topic}</span>
                            </div>
                            <p className="text-sm text-gray-700 mb-2">{content.content}</p>
                            <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                              Level: {content.learning_level}
                            </span>
                            {content.resources && content.resources.length > 0 && (
                              <div className="mt-3 space-y-1">
                                {content.resources.map((resource, rIdx) => (
                                  <p key={rIdx} className="text-xs text-gray-600 truncate">
                                    {resource}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Savings Progress */}
                  <div>
                    <h3 className="font-semibold text-gray-800 mb-2">Savings Progress</h3>
                    <div className="bg-gradient-to-r from-[#00a86b] to-[#00c97a] text-white p-4 rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-green-100">Current</span>
                        <span className="text-2xl font-bold">${coachData.savings_progress.current_savings}</span>
                      </div>
                      <div className="w-full bg-green-400 rounded-full h-2 mb-2">
                        <div
                          className="bg-white h-2 rounded-full"
                          style={{ width: `${coachData.savings_progress.progress_percentage}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-green-100">
                        <span>{coachData.savings_progress.progress_percentage.toFixed(1)}% of ${coachData.savings_progress.savings_goal} goal</span>
                        <span>${coachData.savings_progress.monthly_savings_rate}/mo</span>
                      </div>
                      <p className="text-xs text-green-100 mt-2">
                        Projected completion: {coachData.savings_progress.projected_goal_date}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-around items-center py-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'home'
                  ? 'text-[#00a86b] bg-green-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <HomeIcon className="w-6 h-6" />
              <span className="text-xs font-medium">Home</span>
            </button>

            <button
              onClick={() => setActiveTab('transactions')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'transactions'
                  ? 'text-[#00a86b] bg-green-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Receipt className="w-6 h-6" />
              <span className="text-xs font-medium">Transactions</span>
            </button>

            <button
              onClick={() => setActiveTab('budget')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'budget'
                  ? 'text-[#00a86b] bg-green-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <PieChart className="w-6 h-6" />
              <span className="text-xs font-medium">Budget</span>
            </button>

            <button
              onClick={() => setActiveTab('payments')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'payments'
                  ? 'text-[#00a86b] bg-green-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <CreditCard className="w-6 h-6" />
              <span className="text-xs font-medium">Payments</span>
            </button>

            <button
              onClick={() => setActiveTab('help')}
              className={`flex flex-col items-center gap-1 py-2 px-4 rounded-lg transition-colors ${
                activeTab === 'help'
                  ? 'text-[#00a86b] bg-green-50'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <HelpCircle className="w-6 h-6" />
              <span className="text-xs font-medium">Help</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  )
}
