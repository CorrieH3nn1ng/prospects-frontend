// Composable for managing user preferences and settings
// This handles column visibility, table settings, and other user customizations

export interface TableColumnPreference {
  name: string
  label: string
  visible: boolean
  order: number
  width?: number
}

export interface UserTablePreferences {
  callsTable: {
    columns: TableColumnPreference[]
    pageSize: number
    sortBy: string
    sortOrder: 'asc' | 'desc'
  }
}

export function useUserPreferences() {
  const storageKey = 'user_table_preferences'
  
  // Default column configurations for calls table
  const defaultCallsTablePreferences: TableColumnPreference[] = [
    { name: 'client', label: 'Client', visible: true, order: 1, width: 150 },
    { name: 'contact_person', label: 'Contact Person', visible: true, order: 2, width: 120 },
    { name: 'contact_email', label: 'Contact Email', visible: false, order: 3, width: 180 },
    { name: 'phone', label: 'Contact Number', visible: false, order: 4, width: 120 },
    { name: 'contact_designation', label: 'Designation', visible: false, order: 5, width: 120 },
    { name: 'type_of_business', label: 'Business Type', visible: false, order: 6, width: 120 },
    { name: 'status', label: 'Status', visible: true, order: 7, width: 100 },
    { name: 'scheduled_date', label: 'Scheduled Date', visible: true, order: 8, width: 120 },
    { name: 'followup_date', label: 'Follow-up', visible: false, order: 9, width: 100 },
    { name: 'client_interest_level', label: 'Interest Level', visible: false, order: 10, width: 100 },
    { name: 'client_mood', label: 'Client Mood', visible: false, order: 11, width: 100 },
    { name: 'potential_value', label: 'Potential Value', visible: false, order: 12, width: 100 },
    { name: 'has_drc_office', label: 'DRC Office', visible: false, order: 13, width: 80 },
    { name: 'actions_required', label: 'Activity', visible: true, order: 14, width: 100 },
    { name: 'inco_terms', label: 'Inco Terms', visible: false, order: 15, width: 100 },
    { name: 'actions', label: 'Actions', visible: true, order: 16, width: 100 }
  ]

  const defaultPreferences: UserTablePreferences = {
    callsTable: {
      columns: defaultCallsTablePreferences,
      pageSize: 10,
      sortBy: 'created_at',
      sortOrder: 'desc'
    }
  }

  // Get preferences from localStorage
  function getPreferences(): UserTablePreferences {
    try {
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const parsed = JSON.parse(stored)
        // Merge with defaults to handle new columns
        return {
          ...defaultPreferences,
          ...parsed,
          callsTable: {
            ...defaultPreferences.callsTable,
            ...parsed.callsTable,
            columns: mergeColumnPreferences(defaultCallsTablePreferences, parsed.callsTable?.columns || [])
          }
        }
      }
    } catch (error) {
      console.error('Error loading user preferences:', error)
    }
    return defaultPreferences
  }

  // Merge default columns with saved preferences
  function mergeColumnPreferences(defaults: TableColumnPreference[], saved: TableColumnPreference[]): TableColumnPreference[] {
    const merged = [...defaults]
    
    saved.forEach(savedCol => {
      const index = merged.findIndex(col => col.name === savedCol.name)
      if (index >= 0) {
        merged[index] = { ...merged[index], ...savedCol }
      }
    })
    
    return merged.sort((a, b) => a.order - b.order)
  }

  // Save preferences to localStorage
  function savePreferences(preferences: UserTablePreferences) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences))
    } catch (error) {
      console.error('Error saving user preferences:', error)
    }
  }

  // Get visible columns for calls table
  function getVisibleCallsColumns(): TableColumnPreference[] {
    const prefs = getPreferences()
    return prefs.callsTable.columns
      .filter(col => col.visible)
      .sort((a, b) => a.order - b.order)
  }

  // Update column visibility
  function updateColumnVisibility(tableName: 'callsTable', columnName: string, visible: boolean) {
    const prefs = getPreferences()
    const column = prefs[tableName].columns.find(col => col.name === columnName)
    if (column) {
      column.visible = visible
      savePreferences(prefs)
    }
  }

  // Update column order
  function updateColumnOrder(tableName: 'callsTable', columns: TableColumnPreference[]) {
    const prefs = getPreferences()
    prefs[tableName].columns = columns
    savePreferences(prefs)
  }

  // Reset to defaults
  function resetToDefaults() {
    localStorage.removeItem(storageKey)
  }

  // Get column configuration for Quasar table
  function getQuasarTableColumns() {
    const visibleColumns = getVisibleCallsColumns()
    
    return visibleColumns.map(col => ({
      name: col.name,
      required: col.name === 'client',
      label: col.label,
      align: 'left' as const,
      field: col.name,
      sortable: true,
      style: col.width ? `width: ${col.width}px; max-width: ${col.width}px;` : undefined,
      headerStyle: col.width ? `width: ${col.width}px; max-width: ${col.width}px;` : undefined,
      classes: 'text-truncate',
      // Special formatting for specific columns
      format: getColumnFormatter(col.name)
    }))
  }

  // Get formatter function for specific columns
  function getColumnFormatter(columnName: string) {
    switch (columnName) {
      case 'client':
        return (val: any, row: any) => row.client?.name || 'N/A'
      case 'scheduled_date':
      case 'followup_date':
        return (val: string) => val ? new Date(val).toLocaleDateString() : ''
      case 'actions_required':
        return (val: any[]) => val ? `${val.length} action${val.length !== 1 ? 's' : ''}` : '0 actions'
      case 'has_drc_office':
        return (val: boolean) => val ? 'Yes' : 'No'
      case 'client_interest_level':
      case 'client_mood':
      case 'client_satisfaction_level':
        return (val: number) => val ? `${val}/5` : ''
      default:
        return undefined
    }
  }

  return {
    getPreferences,
    savePreferences,
    getVisibleCallsColumns,
    updateColumnVisibility,
    updateColumnOrder,
    resetToDefaults,
    getQuasarTableColumns,
    defaultCallsTablePreferences
  }
}