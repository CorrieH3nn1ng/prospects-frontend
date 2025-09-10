import { ref } from 'vue'

export interface Client {
  id: number
  name: string
  code: string
  email?: string
  phone?: string
  website?: string
  address?: string
  city?: string
  state?: string
  postal_code?: string
  country?: string
  industry?: string
  business_type?: string
  employee_count?: number
  annual_revenue?: number
  primary_contact_name?: string
  primary_contact_email?: string
  primary_contact_phone?: string
  primary_contact_designation?: string
  company_id: number
  branch_id?: number
  status?: 'active' | 'inactive' | 'prospect' | 'customer'
  notes?: string
  tags?: string[]
  created_at: string
}

// Shared client data across the application
const clients = ref<Client[]>([])
const clientsLoaded = ref(false)

// Helper function to generate client code
function generateClientCode(name: string): string {
  // Remove special characters and spaces, take first 3 characters and add timestamp
  const cleanName = name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase()
  const prefix = cleanName.substring(0, 3).padEnd(3, 'X')
  const timestamp = Date.now().toString().slice(-6)
  return `CL-${prefix}-${timestamp}`
}

export function useClients() {
  const loadClients = async () => {
    if (clientsLoaded.value) return
    
    try {
      // Get current user data for branch filtering
      const userData = localStorage.getItem('user_data')
      let params = ''
      if (userData) {
        const user = JSON.parse(userData)
        if (user.branch?.id) {
          params = `?branch_id=${user.branch.id}`
        } else if (user.company?.id) {
          params = `?company_id=${user.company.id}`
        }
      }
      
      const response = await fetch(`http://localhost:8000/api/clients${params}`, {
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
      clients.value = data?.data || data || []
      clientsLoaded.value = true
    } catch (error) {
      console.error('Failed to load clients:', error)
      clients.value = []
    }
  }

  const addClient = async (client: Omit<Client, 'id' | 'created_at' | 'code'>) => {
    try {
      // Get current user data for company/branch info
      const userData = localStorage.getItem('user_data')
      let clientData = { 
        ...client,
        status: client.status || 'prospect',
        code: generateClientCode(client.name)
      }
      
      if (userData) {
        const user = JSON.parse(userData)
        if (user.company?.id) {
          clientData.company_id = user.company.id
        }
        if (user.branch?.id) {
          clientData.branch_id = user.branch.id
        }
      }
      
      // Ensure company_id is provided
      if (!clientData.company_id) {
        throw new Error('Company ID is required')
      }
      
      const response = await fetch('http://localhost:8000/api/clients', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(clientData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to create client')
      }

      const data = await response.json()
      const newClient = data?.data || data
      clients.value.unshift(newClient)
      return newClient
    } catch (error) {
      console.error('Failed to add client:', error)
      throw error
    }
  }

  const updateClient = async (id: number, updates: Partial<Client>) => {
    try {
      // Get current user data for company/branch info if not already provided
      const userData = localStorage.getItem('user_data')
      let updateData = { ...updates }
      
      if (userData && (!updateData.company_id && !updateData.branch_id)) {
        const user = JSON.parse(userData)
        if (user.company?.id) {
          updateData.company_id = user.company.id
        }
        if (user.branch?.id) {
          updateData.branch_id = user.branch.id
        }
      }
      
      const response = await fetch(`http://localhost:8000/api/clients/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(updateData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to update client')
      }

      const data = await response.json()
      const updatedClient = data?.data || data
      
      const index = clients.value.findIndex(client => client.id === id)
      if (index !== -1) {
        clients.value[index] = updatedClient
        return clients.value[index]
      }
      return updatedClient
    } catch (error) {
      console.error('Failed to update client:', error)
      throw error
    }
  }

  const deleteClient = async (id: number) => {
    try {
      const response = await fetch(`http://localhost:8000/api/clients/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || 'Failed to delete client')
      }

      const index = clients.value.findIndex(client => client.id === id)
      if (index !== -1) {
        const deletedClient = clients.value[index]
        clients.value.splice(index, 1)
        return deletedClient
      }
      return null
    } catch (error) {
      console.error('Failed to delete client:', error)
      throw error
    }
  }

  const getClientById = (id: number) => {
    return clients.value.find(client => client.id === id) || null
  }

  const getClientOptions = async () => {
    await loadClients()
    return clients.value.map(client => ({
      label: client.name,
      value: client.id,
      client: client
    }))
  }

  return {
    clients,
    loadClients,
    addClient,
    updateClient,
    deleteClient,
    getClientById,
    getClientOptions
  }
}