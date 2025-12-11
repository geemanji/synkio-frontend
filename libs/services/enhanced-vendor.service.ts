/**
 * Enhanced Vendor Service with MCP Safety Integration
 * Frontend service for MCP-powered vendor operations
 */

import { getBackendUrl } from '../utils'

export interface VendorSafetyProfile {
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  safetyScore: number;
  verificationStatus: 'verified' | 'pending' | 'unverified' | 'flagged';
  lastChecked: string;
  trustBadge: string;
  reputation: {
    totalTransactions: number;
    successRate: number;
    disputeRate: number;
    averageRating: number;
  };
}

export interface EnhancedVendor {
  email: string;
  businessName: string;
  category: string;
  walletAddress: string;
  chain: string;
  safety: VendorSafetyProfile;
  products?: any[];
}

export interface TransactionSafetyCheck {
  isApproved: boolean;
  paymentMethod: 'direct' | 'escrow' | 'blocked';
  requiresEscrow: boolean;
  riskLevel: string;
  recommendation: string;
  reasons: string[];
  estimatedFees: {
    platform: number;
    escrow: number;
    gas: number;
    total: number;
  };
}

/**
 * Fetch enhanced vendors with safety profiles
 */
export async function fetchEnhancedVendors(filters: {
  category?: string;
  minReputation?: number;
  safetyLevel?: 'low' | 'medium' | 'high' | 'critical';
  verificationStatus?: 'verified' | 'pending' | 'unverified' | 'flagged';
} = {}) {
  try {
    const backendUrl = getBackendUrl()
    const params = new URLSearchParams()
    
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined) {
        params.append(key, value.toString())
      }
    })

    const url = `${backendUrl}/api/enhanced-vendors${params.toString() ? `?${params.toString()}` : ''}`
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch enhanced vendors: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error fetching enhanced vendors:', error)
    
    if (error.message?.includes('Failed to fetch') || error.message?.includes('NetworkError')) {
      return {
        success: false,
        error: 'Unable to connect to the server. Please check your connection and try again.',
        data: { 
          vendors: [], 
          pagination: { page: 1, limit: 20, total: 0, pages: 0 },
          safety: { totalVendors: 0, verifiedVendors: 0, highRiskVendors: 0, averageSafetyScore: 0 }
        }
      }
    }

    throw error
  }
}

/**
 * Get detailed vendor profile with safety information
 */
export async function fetchEnhancedVendorProfile(vendorEmail: string) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/${vendorEmail}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch vendor profile: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error fetching vendor profile:', error)
    throw error
  }
}

/**
 * Create enhanced vendor with safety verification
 */
export async function createEnhancedVendor(vendorData: {
  email: string;
  walletAddress: string;
  businessName: string;
  category: string;
  chain?: string;
}) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ...vendorData,
        chain: vendorData.chain || 'ethereum'
      })
    })

    if (!response.ok) {
      throw new Error(`Failed to create vendor: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error creating enhanced vendor:', error)
    throw error
  }
}

/**
 * Check transaction safety before payment
 */
export async function checkTransactionSafety(transactionData: {
  buyerWallet: string;
  vendorEmail: string;
  amount: string;
  chain: string;
  productId?: string;
}): Promise<TransactionSafetyCheck> {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/check-transaction-safety`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(transactionData)
    })

    if (!response.ok) {
      throw new Error(`Transaction safety check failed: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()
    
    if (result.success) {
      return {
        isApproved: result.data.transaction.isApproved,
        paymentMethod: result.data.transaction.paymentMethod,
        requiresEscrow: result.data.transaction.requiresEscrow,
        riskLevel: result.data.safety.riskLevel,
        recommendation: result.data.safety.recommendation,
        reasons: result.data.safety.reasons,
        estimatedFees: result.data.transaction.estimatedFees
      }
    } else {
      throw new Error(result.error || 'Transaction safety check failed')
    }
  } catch (error: any) {
    console.error('Error checking transaction safety:', error)
    
    // Return safe fallback
    return {
      isApproved: false,
      paymentMethod: 'blocked',
      requiresEscrow: true,
      riskLevel: 'unknown',
      recommendation: '⚠️ Safety check unavailable - proceed with caution',
      reasons: ['Unable to verify transaction safety'],
      estimatedFees: { platform: 0, escrow: 0, gas: 0, total: 0 }
    }
  }
}

/**
 * Get vendor safety dashboard data
 */
export async function fetchVendorSafetyDashboard() {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/safety-dashboard`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch safety dashboard: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error fetching safety dashboard:', error)
    throw error
  }
}

/**
 * Verify vendor wallet ownership
 */
export async function verifyVendorWallet(vendorEmail: string, walletData: {
  walletAddress: string;
  chain: string;
  signature: string;
}) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/${vendorEmail}/verify-wallet`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(walletData)
    })

    if (!response.ok) {
      throw new Error(`Wallet verification failed: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error verifying wallet:', error)
    throw error
  }
}

/**
 * Get real-time vendor safety status
 */
export async function getVendorSafetyStatus(vendorEmail: string) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/${vendorEmail}/safety-status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Failed to get safety status: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error getting safety status:', error)
    throw error
  }
}

/**
 * Check product listing eligibility
 */
export async function checkListingEligibility(vendorEmail: string, productData: any) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/${vendorEmail}/products/check-listing-eligibility`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ productData })
    })

    if (!response.ok) {
      throw new Error(`Listing eligibility check failed: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error checking listing eligibility:', error)
    throw error
  }
}

/**
 * Monitor vendor activity
 */
export async function monitorVendorActivity(vendorEmail: string) {
  try {
    const backendUrl = getBackendUrl()
    const response = await fetch(`${backendUrl}/api/enhanced-vendors/${vendorEmail}/activity-monitor`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    })

    if (!response.ok) {
      throw new Error(`Activity monitoring failed: ${response.status} ${response.statusText}`)
    }

    return await response.json()
  } catch (error: any) {
    console.error('Error monitoring vendor activity:', error)
    throw error
  }
}

/**
 * Utility functions for safety UI
 */
export function getSafetyColor(riskLevel: string): string {
  const colors = {
    low: '#10B981',      // Green
    medium: '#F59E0B',   // Yellow  
    high: '#EF4444',     // Red
    critical: '#DC2626', // Dark red
    unknown: '#6B7280'   // Gray
  }
  return colors[riskLevel as keyof typeof colors] || colors.unknown
}

export function getSafetyIcon(riskLevel: string): string {
  const icons = {
    low: '✅',
    medium: '⚠️', 
    high: '🚨',
    critical: '🛑',
    unknown: '❓'
  }
  return icons[riskLevel as keyof typeof icons] || icons.unknown
}

export function formatSafetyScore(score: number): string {
  if (score >= 90) return 'Excellent'
  if (score >= 80) return 'Good'  
  if (score >= 70) return 'Fair'
  if (score >= 60) return 'Poor'
  return 'Critical'
}

export function shouldShowSafetyWarning(vendor: EnhancedVendor): boolean {
  return vendor.safety.riskLevel === 'high' || 
         vendor.safety.riskLevel === 'critical' ||
         vendor.safety.verificationStatus === 'flagged'
}