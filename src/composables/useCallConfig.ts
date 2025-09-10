// Composable for managing dynamic call configuration data
// This would typically come from API calls to admin-managed tables

export interface CallType {
  id: number
  name: string
  description?: string
  active: boolean
}

export interface Service {
  id: number
  name: string
  description?: string
  category?: string
  active: boolean
}

export interface Opportunity {
  id: number
  title: string
  description: string
  value_estimate?: number
  probability?: number
  target_date?: string
  status: 'Identified' | 'Qualified' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost'
}

export interface RouteChallenge {
  id: number
  type: 'Route' | 'Challenge'
  title: string
  description: string
  impact_level: 'Low' | 'Medium' | 'High'
  status: 'Open' | 'In Progress' | 'Resolved' | 'Blocked'
}

export interface CallNote {
  id: number
  content: string
  type: 'Manual' | 'Voice-to-Text'
  created_at: string
  created_by?: string
}

export interface CallDocument {
  id: number
  name: string
  file_path: string
  file_type: string
  file_size: number
  uploaded_at: string
  uploaded_by?: string
}

export function useCallConfig() {
  // Mock data - in real app, these would come from API calls
  const callTypes: CallType[] = [
    { id: 1, name: 'Initial Contact', description: 'First contact with potential client', active: true },
    { id: 2, name: 'Follow-up', description: 'Follow-up call', active: true },
    { id: 3, name: 'Technical Discussion', description: 'Technical requirements discussion', active: true },
    { id: 4, name: 'Proposal Presentation', description: 'Presenting proposal to client', active: true },
    { id: 5, name: 'Negotiation', description: 'Contract negotiation call', active: true },
    { id: 6, name: 'Project Update', description: 'Update call for existing projects', active: true }
  ]

  const services: Service[] = [
    { id: 1, name: 'Logistics Management', category: 'Logistics', active: true },
    { id: 2, name: 'Supply Chain Consulting', category: 'Consulting', active: true },
    { id: 3, name: 'Freight Forwarding', category: 'Logistics', active: true },
    { id: 4, name: 'Customs Clearance', category: 'Compliance', active: true },
    { id: 5, name: 'Warehousing', category: 'Storage', active: true },
    { id: 6, name: 'Transportation', category: 'Logistics', active: true },
    { id: 7, name: 'Project Management', category: 'Management', active: true },
    { id: 8, name: 'Risk Assessment', category: 'Consulting', active: true }
  ]

  const interestLevels = [
    { value: 1, label: '1 - Very Low Interest', color: 'red-9' },
    { value: 2, label: '2 - Low Interest', color: 'red-6' },
    { value: 3, label: '3 - Moderate Interest', color: 'orange' },
    { value: 4, label: '4 - High Interest', color: 'light-green' },
    { value: 5, label: '5 - Very High Interest', color: 'green' }
  ]

  const moodLevels = [
    { value: 1, label: '1 - Totally Uninterested', color: 'red-9' },
    { value: 2, label: '2 - Disengaged', color: 'red-6' },
    { value: 3, label: '3 - Neutral', color: 'orange' },
    { value: 4, label: '4 - Positive', color: 'light-green' },
    { value: 5, label: '5 - Very Engaged', color: 'green' }
  ]

  const potentialValues = [
    { value: 1000, label: 'Low ($1K)', color: 'grey' },
    { value: 10000, label: 'Medium ($10K)', color: 'orange' },
    { value: 100000, label: 'High ($100K)', color: 'green' },
    { value: 500000, label: 'Very High ($500K)', color: 'teal' },
    { value: 1000000, label: 'Enterprise ($1M+)', color: 'purple' }
  ]

  const satisfactionLevels = [
    { value: 1, label: 'Very Dissatisfied', emoji: '😞', color: 'red-9' },
    { value: 2, label: 'Dissatisfied', emoji: '😐', color: 'red-6' },
    { value: 3, label: 'Neutral', emoji: '😊', color: 'orange' },
    { value: 4, label: 'Satisfied', emoji: '😄', color: 'light-green' },
    { value: 5, label: 'Very Satisfied', emoji: '🤩', color: 'green' }
  ]

  const incoterms = [
    { value: 'EXW', label: 'EXW - Ex Works', description: 'Seller makes goods available at their premises' },
    { value: 'FCA', label: 'FCA - Free Carrier', description: 'Seller delivers goods to carrier nominated by buyer' },
    { value: 'CPT', label: 'CPT - Carriage Paid To', description: 'Seller pays for carriage to named destination' },
    { value: 'CIP', label: 'CIP - Carriage and Insurance Paid To', description: 'Seller pays for carriage and insurance to destination' },
    { value: 'DAP', label: 'DAP - Delivered at Place', description: 'Seller delivers when goods are placed at buyer\'s disposal' },
    { value: 'DPU', label: 'DPU - Delivered at Place Unloaded', description: 'Seller delivers when goods are unloaded at destination' },
    { value: 'DDP', label: 'DDP - Delivered Duty Paid', description: 'Seller delivers when goods are available for unloading' },
    { value: 'FAS', label: 'FAS - Free Alongside Ship', description: 'Seller delivers when goods are placed alongside vessel' },
    { value: 'FOB', label: 'FOB - Free on Board', description: 'Seller delivers when goods pass ship\'s rail at port' },
    { value: 'CFR', label: 'CFR - Cost and Freight', description: 'Seller pays costs and freight to destination port' },
    { value: 'CIF', label: 'CIF - Cost, Insurance and Freight', description: 'Seller pays cost, insurance and freight to destination' }
  ]

  // Functions that would typically make API calls
  const getCallTypes = () => callTypes.filter(type => type.active)
  const getServices = () => services.filter(service => service.active)
  const getInterestLevels = () => interestLevels
  const getMoodLevels = () => moodLevels
  const getPotentialValues = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/potential-values', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      return (data?.data || data || []).map((item: any) => ({
        value: item.id,
        label: item.name,
        color: item.color
      }))
    } catch (error) {
      console.error('Error loading potential values:', error)
      return potentialValues // Fallback to hardcoded values
    }
  }
  const getSatisfactionLevels = () => satisfactionLevels
  const getIncoterms = () => incoterms

  const getCallTypeOptions = () => getCallTypes().map(type => ({
    value: type.id,
    label: type.name
  }))

  const getServiceOptions = () => getServices().map(service => ({
    value: service.id,
    label: service.name,
    category: service.category
  }))

  return {
    // Data
    callTypes,
    services,
    interestLevels,
    moodLevels,
    potentialValues,
    satisfactionLevels,
    incoterms,
    
    // Getters
    getCallTypes,
    getServices,
    getInterestLevels,
    getMoodLevels,
    getPotentialValues,
    getSatisfactionLevels,
    getIncoterms,
    getCallTypeOptions,
    getServiceOptions
  }
}