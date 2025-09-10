<template>
  <q-card class="professional-form responsive-modal">
    <!-- Header -->
    <q-card-section class="q-pb-none bg-gradient-to-r from-primary to-secondary text-white">
      <div class="row items-center justify-between">
        <div class="text-h6">
          <q-icon name="phone" class="q-mr-sm" />
          {{ call ? 'Edit Call' : 'New Call' }}
        </div>
        <div class="row items-center q-gutter-sm">
          <q-btn
            icon="help"
            flat
            round
            dense
            color="white"
            @click="showHelp"
          >
            <q-tooltip>Help - How to Capture a Call</q-tooltip>
          </q-btn>
          <q-chip 
            :color="call ? 'warning' : 'positive'" 
            text-color="white" 
            :label="call ? 'Updating' : 'Creating'"
            dense
          />
        </div>
      </div>
    </q-card-section>

    <q-card-section class="q-pa-sm">
      <q-form ref="callForm" class="ultra-compact-form">
        
        <!-- Basic Information - 2 Columns -->
        <div class="row q-gutter-sm q-mb-sm">
          <div class="col">
            <q-select
              v-model="form.client_id"
              :options="filteredClientOptions"
              label="Client *"
              outlined
              dense
              :rules="[val => !!val || 'Client selection is required']"
              @update:model-value="onClientSelect"
              use-input
              hide-selected
              fill-input
              input-debounce="0"
              @filter="filterClients"
              @new-value="createNewClient"
              new-value-mode="add-unique"
            >
              <template v-slot:no-option>
                <q-item clickable @click="createQuickClientFromSearch">
                  <q-item-section avatar>
                    <q-icon name="add_circle" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Create new client: "{{ clientSearchText }}"</q-item-label>
                    <q-item-label caption>Click here or press Enter to create</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
              
              <template v-slot:after-options v-if="showCreateOption">
                <q-separator />
                <q-item clickable @click="createQuickClient">
                  <q-item-section avatar>
                    <q-icon name="add_circle" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Create new client: "{{ clientSearchText }}"</q-item-label>
                    <q-item-label caption>Quick create with minimal details</q-item-label>
                  </q-item-section>
                </q-item>
              </template>
            </q-select>
          </div>
          <div class="col">
            <q-select
              v-model="form.call_type_id"
              :options="callTypeOptions"
              label="Type of Call *"
              outlined
              dense
              :rules="[val => !!val || 'Call type is required']"
              emit-value
              map-options
            />
          </div>
        </div>

        <!-- Contact Information - 4 Columns -->
        <div class="row q-gutter-sm q-mb-sm">
          <div class="col-md-3 col-6">
            <q-input
              v-model="form.contact_person"
              label="Contact Person *"
              outlined
              dense
              :rules="[val => !!val || 'Contact person is required']"
            />
          </div>
          <div class="col-md-3 col-6">
            <q-input
              v-model="form.contact_email"
              label="Contact Email *"
              outlined
              dense
              type="email"
              :rules="[val => !!val || 'Contact email is required', val => /.+@.+\..+/.test(val) || 'Email must be valid']"
            />
          </div>
          <div class="col-md-3 col-6">
            <q-input
              v-model="form.phone"
              label="Contact Number *"
              outlined
              dense
              :rules="[val => !!val || 'Contact number is required']"
            />
          </div>
          <div class="col-md-3 col-6">
            <q-input
              v-model="form.contact_designation"
              label="Designation"
              outlined
              dense
            />
          </div>
        </div>

        <!-- Business Details - 3 Columns -->
        <div class="row q-gutter-sm q-mb-sm">
          <div class="col">
            <q-input
              v-model="form.type_of_business"
              label="Type of Business"
              outlined
              dense
            />
          </div>
          <div class="col">
            <q-input
              v-model="form.area_of_work"
              label="Area of Work"
              outlined
              dense
            />
          </div>
          <div class="col">
            <q-select
              v-model="form.potential_value_id"
              :options="potentialValues"
              label="Potential Value"
              outlined
              dense
              emit-value
              map-options
            />
          </div>
        </div>

        <!-- Status & Dates - 3 Columns -->
        <div class="row q-gutter-sm q-mb-sm">
          <div class="col">
            <q-select
              v-model="form.status"
              :options="statusOptions"
              label="Status *"
              outlined
              dense
              :rules="[val => !!val || 'Status is required']"
            />
          </div>
          <div class="col">
            <q-input
              v-model="form.scheduled_date"
              label="Scheduled Date & Time *"
              outlined
              dense
              type="datetime-local"
              :rules="[val => !!val || 'Scheduled date is required']"
            />
          </div>
          <div class="col">
            <q-input
              v-model="form.followup_date"
              label="Follow-up Date"
              outlined
              dense
              type="date"
            />
          </div>
        </div>

        <!-- Services - Compact Checkboxes -->
        <div class="q-mb-sm">
          <div class="text-caption text-grey-7 q-mb-xs">Services Required</div>
          <div class="row q-gutter-xs">
            <q-checkbox
              v-for="service in serviceOptions.slice(0, 8)"
              :key="service.value"
              v-model="form.services"
              :val="service.value"
              :label="service.label"
              dense
              size="xs"
              class="col-md-3 col-6 text-caption"
            />
          </div>
        </div>

        <!-- Assessment - Inline Chips -->
        <div class="row q-gutter-sm q-mb-sm">
          <div class="col">
            <div class="text-caption text-grey-7 q-mb-xs">Interest Level</div>
            <div class="row q-gutter-xs">
              <q-chip
                v-for="level in interestLevelsOptions.slice(0, 5)"
                :key="level.value"
                :color="form.client_interest_level === level.value ? level.color : 'grey-3'"
                :text-color="form.client_interest_level === level.value ? 'white' : 'grey-7'"
                :outline="form.client_interest_level !== level.value"
                size="xs"
                clickable
                @click="form.client_interest_level = level.value"
                dense
              >
                {{ level.value }}
              </q-chip>
            </div>
          </div>
          
          <div class="col">
            <div class="text-caption text-grey-7 q-mb-xs">Client Mood</div>
            <div class="row q-gutter-xs">
              <q-chip
                v-for="mood in clientMoodsOptions.slice(0, 5)"
                :key="mood.value"
                :color="form.client_mood === mood.value ? mood.color : 'grey-3'"
                :text-color="form.client_mood === mood.value ? 'white' : 'grey-7'"
                :outline="form.client_mood !== mood.value"
                size="xs"
                clickable
                @click="form.client_mood = mood.value"
                dense
              >
                {{ mood.emoji || mood.value }}
              </q-chip>
            </div>
          </div>
          
          <div class="col">
            <div class="text-caption text-grey-7 q-mb-xs">Satisfaction</div>
            <div class="row q-gutter-xs">
              <q-chip
                v-for="level in satisfactionLevels.slice(0, 5)"
                :key="level.value"
                :color="form.client_satisfaction_level === level.value ? level.color : 'grey-3'"
                :text-color="form.client_satisfaction_level === level.value ? 'white' : 'grey-7'"
                :outline="form.client_satisfaction_level !== level.value"
                size="xs"
                clickable
                @click="form.client_satisfaction_level = level.value"
                dense
              >
                {{ level.emoji || level.value }}
              </q-chip>
            </div>
          </div>
        </div>

        <!-- Additional Options - Single Row -->
        <div class="row q-gutter-sm q-mb-sm items-center">
          <div class="col-auto">
            <q-checkbox
              v-model="form.has_drc_office"
              label="Has DRC Office"
              dense
              size="xs"
            />
          </div>
        </div>

        <div class="row q-gutter-sm">
          <q-checkbox
            v-model="form.has_drc_office"
            label="Has office in DRC"
            class="col-12"
          />
        </div>

        <div class="row q-gutter-sm">
          <q-select
            v-model="form.client_interest_level"
            :options="interestLevelsOptions"
            label="Client Interest Level"
            outlined
            emit-value
            map-options
            class="col"
          >
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-chip :color="scope.opt.color" text-color="white" size="sm">
                    {{ scope.opt.value }}
                  </q-chip>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
          
          <q-select
            v-model="form.client_mood"
            :options="clientMoodsOptions"
            label="Client Mood"
            outlined
            emit-value
            map-options
            class="col"
          >
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-chip :color="scope.opt.color" text-color="white" size="sm">
                    {{ scope.opt.value }}
                  </q-chip>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
        </div>

        <div class="row q-gutter-sm">
          <q-select
            v-model="form.potential_value_id"
            :options="potentialValues"
            label="Potential Value"
            outlined
            emit-value
            map-options
            class="col"
          >
            <template v-slot:option="scope">
              <q-item v-bind="scope.itemProps">
                <q-item-section>
                  <q-item-label>{{ scope.opt.label }}</q-item-label>
                </q-item-section>
                <q-item-section side>
                  <q-chip :color="scope.opt.color" text-color="white" size="sm">
                    {{ scope.opt.value }}
                  </q-chip>
                </q-item-section>
              </q-item>
            </template>
          </q-select>
          
          <div class="col">
            <div class="text-subtitle2 q-mb-sm">Client Satisfaction Level</div>
            <div class="row q-gutter-sm justify-center">
              <q-btn
                v-for="level in satisfactionLevels"
                :key="level.value"
                :color="form.client_satisfaction_level === level.value ? level.color : 'grey-3'"
                :text-color="form.client_satisfaction_level === level.value ? 'white' : 'grey-7'"
                :outline="form.client_satisfaction_level !== level.value"
                rounded
                @click="form.client_satisfaction_level = level.value"
                class="q-pa-sm"
              >
                <div class="text-h6">{{ level.emoji }}</div>
                <q-tooltip>{{ level.label }}</q-tooltip>
              </q-btn>
            </div>
          </div>
        </div>

        <q-select
          v-model="form.inco_terms"
          :options="incotermsOptions"
          label="Inco Terms"
          outlined
          emit-value
          map-options
          clearable
        >
          <template v-slot:option="scope">
            <q-item v-bind="scope.itemProps">
              <q-item-section>
                <q-item-label>{{ scope.opt.label }}</q-item-label>
                <q-item-label caption>{{ scope.opt.description }}</q-item-label>
              </q-item-section>
            </q-item>
          </template>
        </q-select>

        <!-- Tabs for Additional Information -->
        <q-tabs v-if="props.call" v-model="activeTab" class="text-grey" active-color="primary" indicator-color="primary" align="justify">
          <q-tab name="actions" label="Actions Required" />
          <q-tab name="opportunities" label="Opportunities" />
          <q-tab name="routes" label="Routes & Challenges" />
          <q-tab name="notes" label="Notes" />
          <q-tab name="documents" label="Documents" />
        </q-tabs>

        <q-separator v-if="props.call" />

        <q-tab-panels v-if="props.call" v-model="activeTab" animated>

          <q-tab-panel name="actions">
            <div class="q-pa-md">
              <div class="text-h6 q-mb-md">Actions Required</div>
              
              <!-- Add New Action -->
              <q-card class="q-mb-md" flat bordered>
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">Add New Action</div>
                  <div class="column q-gutter-sm">
                    <div class="row q-gutter-sm">
                      <q-input
                        v-model="newAction.description"
                        label="Action Description *"
                        outlined
                        dense
                        class="col"
                      />
                      <q-select
                        v-model="newAction.priority"
                        :options="priorityOptions"
                        label="Priority"
                        outlined
                        dense
                        class="col-3"
                      />
                    </div>
                    <div class="row q-gutter-sm">
                      <q-input
                        v-model="newAction.due_date"
                        label="Due Date"
                        outlined
                        dense
                        type="date"
                        class="col"
                      />
                      <q-select
                        v-model="newAction.assigned_to"
                        :options="branchUsers"
                        option-value="id"
                        option-label="name"
                        label="Assigned To"
                        outlined
                        dense
                        clearable
                        class="col"
                        emit-value
                        map-options
                      >
                        <template v-slot:option="scope">
                          <q-item v-bind="scope.itemProps">
                            <q-item-section>
                              <q-item-label>{{ scope.opt.name }}</q-item-label>
                              <q-item-label caption>{{ scope.opt.email }}</q-item-label>
                            </q-item-section>
                          </q-item>
                        </template>
                      </q-select>
                      <q-btn
                        icon="add"
                        color="primary"
                        round
                        dense
                        @click="addAction"
                        :disable="!newAction.description"
                      />
                    </div>
                  </div>
                </q-card-section>
              </q-card>

              <!-- Actions List -->
              <q-list bordered separator v-if="form.actions_required && form.actions_required.length > 0">
                <q-item v-for="(action, index) in form.actions_required" :key="action.id" class="q-pa-md">
                  <q-item-section avatar>
                    <q-checkbox v-model="action.completed" />
                  </q-item-section>
                  
                  <q-item-section>
                    <q-item-label :class="{ 'text-strike': action.completed }">
                      {{ action.description }}
                    </q-item-label>
                    <q-item-label caption>
                      Priority: {{ action.priority }}
                      <span v-if="action.due_date"> | Due: {{ new Date(action.due_date).toLocaleDateString() }}</span>
                    </q-item-label>
                  </q-item-section>
                  
                  <q-item-section side>
                    <q-chip
                      :color="getPriorityColor(action.priority)"
                      text-color="white"
                      size="sm"
                      dense
                    >
                      {{ action.priority }}
                    </q-chip>
                  </q-item-section>
                  
                  <q-item-section side>
                    <q-btn
                      icon="delete"
                      flat
                      round
                      color="negative"
                      size="sm"
                      @click="removeAction(index)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              
              <div v-else class="text-center text-grey-6 q-pa-lg">
                No actions added yet. Use the form above to add actions.
              </div>
            </div>
          </q-tab-panel>

          <!-- Opportunities Tab -->
          <q-tab-panel name="opportunities">
            <div class="q-pa-md">
              <div class="text-h6 q-mb-md">Opportunities</div>
              
              <!-- Add New Opportunity -->
              <q-card class="q-mb-md" flat bordered>
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">Add New Opportunity</div>
                  <div class="row q-gutter-md q-mb-md">
                    <q-input
                      v-model="newOpportunity.title"
                      label="Opportunity Title *"
                      outlined
                      dense
                      class="col"
                    />
                    <q-select
                      v-model="newOpportunity.status"
                      :options="opportunityStatusOptions"
                      label="Status"
                      outlined
                      dense
                      class="col-3"
                    />
                  </div>
                  <q-input
                    v-model="newOpportunity.description"
                    label="Description"
                    outlined
                    dense
                    type="textarea"
                    rows="2"
                    class="q-mb-md"
                  />
                  <div class="row q-gutter-sm">
                    <q-input
                      v-model.number="newOpportunity.value_estimate"
                      label="Value Estimate ($)"
                      outlined
                      dense
                      type="number"
                      class="col"
                    />
                    <q-input
                      v-model.number="newOpportunity.probability"
                      label="Probability (%)"
                      outlined
                      dense
                      type="number"
                      min="0"
                      max="100"
                      class="col"
                    />
                    <q-input
                      v-model="newOpportunity.target_date"
                      label="Target Date"
                      outlined
                      dense
                      type="date"
                      class="col"
                    />
                    <q-btn
                      icon="add"
                      color="primary"
                      round
                      dense
                      @click="addOpportunity"
                      :disable="!newOpportunity.title"
                    />
                  </div>
                </q-card-section>
              </q-card>

              <!-- Opportunities List -->
              <q-list bordered separator v-if="form.opportunities && form.opportunities.length > 0">
                <q-item v-for="(opportunity, index) in form.opportunities" :key="opportunity.id" class="q-pa-md">
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ opportunity.title }}</q-item-label>
                    <q-item-label caption class="q-mt-xs">{{ opportunity.description }}</q-item-label>
                    <div class="row q-gutter-sm q-mt-sm">
                      <q-chip color="primary" text-color="white" size="sm" v-if="opportunity.value_estimate">
                        ${{ opportunity.value_estimate.toLocaleString() }}
                      </q-chip>
                      <q-chip color="info" text-color="white" size="sm" v-if="opportunity.probability">
                        {{ opportunity.probability }}%
                      </q-chip>
                      <q-chip color="secondary" text-color="white" size="sm">
                        {{ opportunity.status }}
                      </q-chip>
                    </div>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      icon="delete"
                      flat
                      round
                      color="negative"
                      size="sm"
                      @click="removeOpportunity(index)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              
              <div v-else class="text-center text-grey-6 q-pa-lg">
                No opportunities added yet.
              </div>
            </div>
          </q-tab-panel>

          <!-- Routes & Challenges Tab -->
          <q-tab-panel name="routes">
            <div class="q-pa-md">
              <div class="text-h6 q-mb-md">Routes & Challenges</div>
              
              <!-- Add New Route/Challenge -->
              <q-card class="q-mb-md" flat bordered>
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">Add New Route or Challenge</div>
                  <div class="row q-gutter-md q-mb-md">
                    <q-select
                      v-model="newRouteChallenge.type"
                      :options="routeChallengeTypeOptions"
                      label="Type"
                      outlined
                      dense
                      class="col-2"
                    />
                    <q-input
                      v-model="newRouteChallenge.title"
                      label="Title *"
                      outlined
                      dense
                      class="col"
                    />
                    <q-select
                      v-model="newRouteChallenge.impact_level"
                      :options="impactLevelOptions"
                      label="Impact"
                      outlined
                      dense
                      class="col-2"
                    />
                    <q-select
                      v-model="newRouteChallenge.status"
                      :options="routeChallengeStatusOptions"
                      label="Status"
                      outlined
                      dense
                      class="col-2"
                    />
                  </div>
                  <div class="row q-gutter-sm">
                    <q-input
                      v-model="newRouteChallenge.description"
                      label="Description"
                      outlined
                      dense
                      type="textarea"
                      rows="2"
                      class="col"
                    />
                    <q-btn
                      icon="add"
                      color="primary"
                      round
                      dense
                      @click="addRouteChallenge"
                      :disable="!newRouteChallenge.title"
                      class="self-start q-mt-md"
                    />
                  </div>
                </q-card-section>
              </q-card>

              <!-- Routes & Challenges List -->
              <q-list bordered separator v-if="form.routes_challenges && form.routes_challenges.length > 0">
                <q-item v-for="(item, index) in form.routes_challenges" :key="item.id" class="q-pa-md">
                  <q-item-section avatar>
                    <q-icon :name="item.type === 'Route' ? 'route' : 'warning'" :color="item.type === 'Route' ? 'blue' : 'orange'" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ item.title }}</q-item-label>
                    <q-item-label caption class="q-mt-xs">{{ item.description }}</q-item-label>
                    <div class="row q-gutter-sm q-mt-sm">
                      <q-chip :color="item.type === 'Route' ? 'blue' : 'orange'" text-color="white" size="sm">
                        {{ item.type }}
                      </q-chip>
                      <q-chip :color="getPriorityColor(item.impact_level)" text-color="white" size="sm">
                        {{ item.impact_level }} Impact
                      </q-chip>
                      <q-chip color="grey" text-color="white" size="sm">
                        {{ item.status }}
                      </q-chip>
                    </div>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      icon="delete"
                      flat
                      round
                      color="negative"
                      size="sm"
                      @click="removeRouteChallenge(index)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              
              <div v-else class="text-center text-grey-6 q-pa-lg">
                No routes or challenges added yet.
              </div>
            </div>
          </q-tab-panel>

          <!-- Notes Tab -->
          <q-tab-panel name="notes">
            <div class="q-pa-md">
              <div class="text-h6 q-mb-md">Call Notes</div>
              
              <!-- Add New Note -->
              <q-card class="q-mb-md" flat bordered>
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">Add New Note</div>
                  <div class="row q-gutter-md q-mb-md">
                    <q-select
                      v-model="newNote.type"
                      :options="noteTypeOptions"
                      label="Note Type"
                      outlined
                      dense
                      class="col-3"
                    />
                    <q-btn
                      v-if="recognition && newNote.type === 'Voice-to-Text'"
                      :icon="isListening ? 'stop' : 'mic'"
                      :color="isListening ? 'negative' : 'primary'"
                      :label="isListening ? 'Stop Recording' : 'Start Recording'"
                      @click="toggleVoiceRecording"
                      class="col-auto"
                    />
                  </div>
                  <q-input
                    v-model="newNote.content"
                    label="Note Content"
                    outlined
                    type="textarea"
                    rows="4"
                    class="q-mb-md"
                    :placeholder="newNote.type === 'Voice-to-Text' ? 'Click Start Recording to add voice notes...' : 'Type your notes here...'"
                  />
                  <div class="row justify-end">
                    <q-btn
                      icon="add"
                      color="primary"
                      label="Add Note"
                      @click="addNote"
                      :disable="!newNote.content"
                    />
                  </div>
                </q-card-section>
              </q-card>

              <!-- Notes List -->
              <q-list bordered separator v-if="form.call_notes && form.call_notes.length > 0">
                <q-item v-for="(note, index) in form.call_notes" :key="note.id" class="q-pa-md">
                  <q-item-section avatar>
                    <q-icon :name="note.type === 'Voice-to-Text' ? 'mic' : 'edit'" :color="note.type === 'Voice-to-Text' ? 'purple' : 'blue'" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-body1 q-mb-sm" style="white-space: pre-wrap;">{{ note.content }}</q-item-label>
                    <q-item-label caption>
                      {{ note.type }} • {{ new Date(note.created_at).toLocaleString() }}
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      icon="delete"
                      flat
                      round
                      color="negative"
                      size="sm"
                      @click="removeNote(index)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              
              <div v-else class="text-center text-grey-6 q-pa-lg">
                No notes added yet.
              </div>
            </div>
          </q-tab-panel>

          <!-- Documents Tab -->
          <q-tab-panel name="documents">
            <div class="q-pa-md">
              <div class="text-h6 q-mb-md">Call Documents</div>
              
              <!-- File Upload -->
              <q-card class="q-mb-md" flat bordered>
                <q-card-section>
                  <div class="text-subtitle2 q-mb-md">Upload Documents</div>
                  <q-file
                    v-model="uploadedFile"
                    label="Choose file(s)"
                    outlined
                    multiple
                    accept=".pdf,.doc,.docx,.txt,.jpg,.png,.xlsx,.csv"
                    max-file-size="10485760"
                    @update:model-value="handleFileUpload"
                  >
                    <template v-slot:prepend>
                      <q-icon name="attach_file" />
                    </template>
                  </q-file>
                  <div class="text-caption text-grey q-mt-xs">
                    Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, XLSX, CSV (Max 10MB each)
                  </div>
                </q-card-section>
              </q-card>

              <!-- Documents List -->
              <q-list bordered separator v-if="form.documents && form.documents.length > 0">
                <q-item v-for="(doc, index) in form.documents" :key="doc.id" class="q-pa-md">
                  <q-item-section avatar>
                    <q-icon :name="getFileIcon(doc.file_type)" color="primary" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-bold">{{ doc.name }}</q-item-label>
                    <q-item-label caption>
                      {{ doc.file_type.toUpperCase() }} • {{ formatFileSize(doc.file_size) }} • {{ new Date(doc.uploaded_at).toLocaleString() }}
                    </q-item-label>
                  </q-item-section>
                  <q-item-section side>
                    <q-btn
                      icon="download"
                      flat
                      round
                      color="primary"
                      size="sm"
                      @click="downloadDocument(doc)"
                      class="q-mr-sm"
                    />
                    <q-btn
                      icon="delete"
                      flat
                      round
                      color="negative"
                      size="sm"
                      @click="removeDocument(index)"
                    />
                  </q-item-section>
                </q-item>
              </q-list>
              
              <div v-else class="text-center text-grey-6 q-pa-lg">
                No documents uploaded yet.
              </div>
            </div>
          </q-tab-panel>
        </q-tab-panels>

        <q-separator />

        <div class="row justify-end q-gutter-sm q-pa-sm">
          <q-btn
            label="Cancel"
            color="grey"
            flat
            @click="$emit('cancel')"
          />
          <q-btn
            @click="handleSubmit"
            label="Save"
            color="primary"
          />
        </div>
      </q-form>
    </q-card-section>
  </q-card>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useClients } from '../../composables/useClients'
import { useCallConfig } from '../../composables/useCallConfig'
import type { Opportunity, RouteChallenge, CallNote, CallDocument } from '../../composables/useCallConfig'

interface Action {
  id: number
  description: string
  priority: 'Low' | 'Medium' | 'High'
  due_date?: string
  assigned_to?: number
  completed: boolean
}

interface Call {
  id?: number
  client_id: number
  contact_person?: string
  contact_email?: string
  phone?: string
  contact_designation?: string
  type_of_business?: string
  call_type_id?: number
  area_of_work?: string
  services?: number[]
  followup_date?: string
  has_drc_office?: boolean
  client_interest_level?: number
  client_mood?: number
  potential_value_id?: number
  client_satisfaction_level?: number
  status: string
  scheduled_date: string
  actions_required?: Action[]
  opportunities?: Opportunity[]
  routes_challenges?: RouteChallenge[]
  call_notes?: CallNote[]
  documents?: CallDocument[]
  inco_terms?: string
  created_at?: string
}

interface Props {
  call?: Call | null
}

const props = defineProps<Props>()
const emit = defineEmits<{
  save: [call: Partial<Call>]
  cancel: []
}>()

const $q = useQuasar()
const { getClientOptions, getClientById } = useClients()
const {
  getCallTypeOptions,
  getServiceOptions,
  getInterestLevels,
  getMoodLevels,
  getPotentialValues,
  getSatisfactionLevels,
  getIncoterms
} = useCallConfig()

const statusOptions = [
  'scheduled',
  'in_progress', 
  'completed',
  'cancelled',
  'follow_up'
]

const form = ref<Partial<Call>>({
  client_id: undefined,
  contact_person: '',
  contact_email: '',
  phone: '',
  contact_designation: '',
  type_of_business: '',
  call_type_id: undefined,
  area_of_work: '',
  services: [],
  followup_date: '',
  has_drc_office: false,
  client_interest_level: undefined,
  client_mood: undefined,
  potential_value_id: undefined,
  client_satisfaction_level: undefined,
  status: 'scheduled',
  scheduled_date: '',
  actions_required: [],
  opportunities: [],
  routes_challenges: [],
  call_notes: [],
  documents: [],
  inco_terms: ''
})

const activeTab = ref('actions')
const newAction = ref({
  description: '',
  priority: 'Medium' as const,
  due_date: '',
  assigned_to: null,
  completed: false
})

const newOpportunity = ref({
  title: '',
  description: '',
  value_estimate: undefined,
  probability: undefined,
  target_date: '',
  status: 'Identified' as const
})

const newRouteChallenge = ref({
  type: 'Route' as const,
  title: '',
  description: '',
  impact_level: 'Medium' as const,
  status: 'Open' as const
})

const newNote = ref({
  content: '',
  type: 'Manual' as const
})

const uploadedFile = ref(null)

const priorityOptions = ['Low', 'Medium', 'High']
const opportunityStatusOptions = ['Identified', 'Qualified', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']
const routeChallengeTypeOptions = ['Route', 'Challenge']
const impactLevelOptions = ['Low', 'Medium', 'High']
const routeChallengeStatusOptions = ['Open', 'In Progress', 'Resolved', 'Blocked']
const noteTypeOptions = ['Manual', 'Voice-to-Text']

const callTypeOptions = ref(getCallTypeOptions())
const serviceOptions = ref(getServiceOptions())
const interestLevels = ref(getInterestLevels())
const moodLevels = ref(getMoodLevels())
const potentialValues = ref([])
const satisfactionLevels = ref(getSatisfactionLevels())
const incotermsOptions = ref(getIncoterms())

const clientOptions = ref([])
const filteredClientOptions = ref([])
const selectedClientDetails = ref(null)
const branchUsers = ref([])
const interestLevelsOptions = ref([])
const clientMoodsOptions = ref([])
const callForm = ref(null)
const clientSearchText = ref('')
const showCreateOption = ref(false)

// Voice recognition setup
const isListening = ref(false)
const recognition = ref<any>(null)

if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
  recognition.value = new SpeechRecognition()
  recognition.value.continuous = true
  recognition.value.interimResults = false
  recognition.value.lang = 'en-US'
}

function onClientSelect(option: any) {
  if (option && option.client) {
    selectedClientDetails.value = option.client
    form.value.contact_person = option.client.primary_contact_name
    form.value.phone = option.client.phone
    form.value.contact_email = option.client.primary_contact_email || option.client.email
  }
}

async function filterClients(val: string, update: any) {
  if (clientOptions.value.length === 0) {
    clientOptions.value = await getClientOptions()
  }
  
  clientSearchText.value = val
  
  update(() => {
    if (val === '') {
      filteredClientOptions.value = clientOptions.value
      showCreateOption.value = false
    } else {
      const needle = val.toLowerCase()
      filteredClientOptions.value = clientOptions.value.filter(option => 
        option.label.toLowerCase().includes(needle)
      )
      
      // Show create option if no exact match found
      showCreateOption.value = filteredClientOptions.value.length === 0 || 
        !filteredClientOptions.value.some(option => 
          option.label.toLowerCase() === needle
        )
    }
  })
}

async function createQuickClient() {
  if (!clientSearchText.value.trim()) return
  
  try {
    // Get current user data for company and branch
    const userData = localStorage.getItem('user_data')
    if (!userData) {
      throw new Error('User data not found')
    }
    
    const user = JSON.parse(userData)
    
    // Generate a unique code based on timestamp and random string
    const timestamp = Date.now().toString(36)
    const randomStr = Math.random().toString(36).substr(2, 5)
    const code = `QUICK-${timestamp}-${randomStr}`.toUpperCase()
    
    // Create client with minimal required data
    const clientData = {
      name: clientSearchText.value.trim(),
      code: code,
      company_id: user.company?.id,
      branch_id: user.branch?.id,
      email: '', // Will be filled later
      phone: '', // Will be filled later
      address: '', // Will be filled later
      primary_contact_name: '',
      status: 'prospect', // Use valid enum value
      notes: 'Created from call capture - needs completion',
      tags: ['quick-created', 'needs-completion']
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
      throw new Error(errorData.error || errorData.message || 'Failed to create client')
    }

    const newClient = await response.json()
    console.log('Created client response:', newClient) // Debug log
    
    // Handle different response structures
    const createdClient = newClient.data || newClient
    
    // Add to client options
    const newOption = {
      label: createdClient.name,
      value: createdClient.id,
      client: createdClient
    }
    
    clientOptions.value.unshift(newOption)
    filteredClientOptions.value.unshift(newOption)
    
    // Select the new client (q-select expects the whole option object)
    form.value.client_id = newOption
    selectedClientDetails.value = createdClient
    
    // Trigger onClientSelect manually to populate other fields
    onClientSelect(newOption)
    
    // Notify user
    $q.notify({
      type: 'positive',
      message: `Client "${createdClient.name}" created successfully. Remember to complete client details later.`,
      position: 'top',
      timeout: 5000
    })
    
    // Reset search
    clientSearchText.value = ''
    showCreateOption.value = false
    
  } catch (error) {
    console.error('Error creating client:', error)
    $q.notify({
      type: 'negative',
      message: error.message || 'Failed to create client',
      position: 'top'
    })
  }
}

function createNewClient(val: string, done: any) {
  if (val.length > 0) {
    clientSearchText.value = val
    createQuickClient().then(() => {
      done(val)
    }).catch(() => {
      done(null)
    })
  }
}

function createQuickClientFromSearch() {
  if (clientSearchText.value) {
    createQuickClient()
  }
}

function addAction() {
  if (!newAction.value.description) return
  
  const action: Action = {
    id: Date.now(),
    description: newAction.value.description,
    priority: newAction.value.priority,
    due_date: newAction.value.due_date || undefined,
    assigned_to: newAction.value.assigned_to || undefined,
    completed: false
  }
  
  if (!form.value.actions_required) {
    form.value.actions_required = []
  }
  
  form.value.actions_required.push(action)
  
  // Reset new action form
  newAction.value = {
    description: '',
    priority: 'Medium',
    due_date: '',
    assigned_to: null,
    completed: false
  }
}

function removeAction(index: number) {
  if (form.value.actions_required) {
    form.value.actions_required.splice(index, 1)
  }
}

function addOpportunity() {
  if (!newOpportunity.value.title) return
  
  const opportunity: Opportunity = {
    id: Date.now(),
    title: newOpportunity.value.title,
    description: newOpportunity.value.description,
    value_estimate: newOpportunity.value.value_estimate,
    probability: newOpportunity.value.probability,
    target_date: newOpportunity.value.target_date || undefined,
    status: newOpportunity.value.status
  }
  
  if (!form.value.opportunities) {
    form.value.opportunities = []
  }
  
  form.value.opportunities.push(opportunity)
  
  // Reset form
  newOpportunity.value = {
    title: '',
    description: '',
    value_estimate: undefined,
    probability: undefined,
    target_date: '',
    status: 'Identified'
  }
}

function removeOpportunity(index: number) {
  if (form.value.opportunities) {
    form.value.opportunities.splice(index, 1)
  }
}

function addRouteChallenge() {
  if (!newRouteChallenge.value.title) return
  
  const item: RouteChallenge = {
    id: Date.now(),
    type: newRouteChallenge.value.type,
    title: newRouteChallenge.value.title,
    description: newRouteChallenge.value.description,
    impact_level: newRouteChallenge.value.impact_level,
    status: newRouteChallenge.value.status
  }
  
  if (!form.value.routes_challenges) {
    form.value.routes_challenges = []
  }
  
  form.value.routes_challenges.push(item)
  
  // Reset form
  newRouteChallenge.value = {
    type: 'Route',
    title: '',
    description: '',
    impact_level: 'Medium',
    status: 'Open'
  }
}

function removeRouteChallenge(index: number) {
  if (form.value.routes_challenges) {
    form.value.routes_challenges.splice(index, 1)
  }
}

function toggleVoiceRecording() {
  if (!recognition.value) return
  
  if (isListening.value) {
    recognition.value.stop()
    isListening.value = false
  } else {
    recognition.value.start()
    isListening.value = true
    
    recognition.value.onresult = (event: any) => {
      const transcript = event.results[event.results.length - 1][0].transcript
      newNote.value.content += (newNote.value.content ? ' ' : '') + transcript
    }
    
    recognition.value.onend = () => {
      isListening.value = false
    }
  }
}

function addNote() {
  if (!newNote.value.content) return
  
  const note: CallNote = {
    id: Date.now(),
    content: newNote.value.content,
    type: newNote.value.type,
    created_at: new Date().toISOString()
  }
  
  if (!form.value.call_notes) {
    form.value.call_notes = []
  }
  
  form.value.call_notes.push(note)
  
  // Reset form
  newNote.value = {
    content: '',
    type: 'Manual'
  }
}

function removeNote(index: number) {
  if (form.value.call_notes) {
    form.value.call_notes.splice(index, 1)
  }
}

function handleFileUpload(files: File[]) {
  if (!files || files.length === 0) return
  
  if (!form.value.documents) {
    form.value.documents = []
  }
  
  files.forEach(file => {
    const document: CallDocument = {
      id: Date.now() + Math.random(),
      name: file.name,
      file_path: URL.createObjectURL(file),
      file_type: file.type || file.name.split('.').pop() || 'unknown',
      file_size: file.size,
      uploaded_at: new Date().toISOString()
    }
    
    form.value.documents!.push(document)
  })
  
  uploadedFile.value = null
}

function removeDocument(index: number) {
  if (form.value.documents) {
    form.value.documents.splice(index, 1)
  }
}

function downloadDocument(doc: CallDocument) {
  const link = document.createElement('a')
  link.href = doc.file_path
  link.download = doc.name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function getFileIcon(fileType: string) {
  const type = fileType.toLowerCase()
  if (type.includes('pdf')) return 'picture_as_pdf'
  if (type.includes('doc')) return 'description'
  if (type.includes('image') || type.includes('jpg') || type.includes('png')) return 'image'
  if (type.includes('excel') || type.includes('xlsx') || type.includes('csv')) return 'table_chart'
  return 'insert_drive_file'
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

function getPriorityColor(priority: string) {
  const colors: Record<string, string> = {
    'Low': 'green',
    'Medium': 'orange',
    'High': 'red'
  }
  return colors[priority] || 'grey'
}

async function loadBranchUsers() {
  try {
    // Get current user data
    const userData = localStorage.getItem('user_data')
    if (!userData) return
    
    const user = JSON.parse(userData)
    if (!user.company?.id) return
    
    // Load users for the current company
    const response = await fetch(`http://localhost:8000/api/users?company_id=${user.company.id}`, {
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
    branchUsers.value = data?.data || data || []
  } catch (error) {
    console.error('Error loading branch users:', error)
    branchUsers.value = []
  }
}

// Load branch users when component mounts
loadBranchUsers()

watch(() => props.call, (newCall) => {
  if (newCall) {
    form.value = { ...newCall }
    // If there's a client_id, load the client details
    if (form.value.client_id) {
      onClientSelect(form.value.client_id)
    }
    // Format datetime for input
    if (form.value.scheduled_date) {
      const date = new Date(form.value.scheduled_date)
      form.value.scheduled_date = date.toISOString().slice(0, 16)
    }
  } else {
    // Reset form for new call
    form.value = {
      client_id: undefined,
      contact_person: '',
      contact_email: '',
      phone: '',
      contact_designation: '',
      type_of_business: '',
      call_type_id: undefined,
      area_of_work: '',
      services: [],
      followup_date: '',
      has_drc_office: false,
      client_interest_level: undefined,
      client_mood: undefined,
      potential_value_id: undefined,
      client_satisfaction_level: undefined,
      status: 'scheduled',
      scheduled_date: '',
          actions_required: [],
      opportunities: [],
      routes_challenges: [],
      call_notes: [],
      documents: [],
      inco_terms: ''
    }
    activeTab.value = 'details'
  }
}, { immediate: true })

// Load dropdown data from APIs
async function loadInterestLevels() {
  try {
    const response = await fetch('http://localhost:8000/api/interest-levels', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    if (response.ok) {
      const data = await response.json()
      interestLevelsOptions.value = (data?.data || data || []).map(level => ({
        label: `${level.name} (${level.value}/10)`,
        value: level.value,
        level: level
      }))
    }
  } catch (error) {
    console.error('Failed to load interest levels:', error)
  }
}

async function loadClientMoods() {
  try {
    const response = await fetch('http://localhost:8000/api/client-moods', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })
    if (response.ok) {
      const data = await response.json()
      clientMoodsOptions.value = (data?.data || data || []).map(mood => ({
        label: `${mood.emoji} ${mood.name} (${mood.value}/10)`,
        value: mood.value,
        mood: mood
      }))
    }
  } catch (error) {
    console.error('Failed to load client moods:', error)
  }
}

async function loadClients() {
  try {
    clientOptions.value = await getClientOptions()
    filteredClientOptions.value = clientOptions.value
  } catch (error) {
    console.error('Failed to load clients:', error)
  }
}

// Initialize data when component mounts
onMounted(async () => {
  loadClients()
  loadInterestLevels()
  loadClientMoods()
  loadBranchUsers()
  
  // Load potential values from API
  try {
    potentialValues.value = await getPotentialValues()
  } catch (error) {
    console.error('Error loading potential values:', error)
  }
})

async function handleSubmit() {
  // Validate the form first
  const isValid = await callForm.value?.validate()
  
  if (!isValid) {
    // Form validation failed - errors are already shown, keep form open
    return
  }

  // Include client_id in the saved call
  // Get current user data for company and branch
  const userData = localStorage.getItem('user_data')
  if (!userData) {
    throw new Error('User data not found')
  }
  
  const user = JSON.parse(userData)
  const rawCallData = {
    ...form.value,
    // Extract the actual client ID from the client selection object
    client_id: typeof form.value.client_id === 'object' ? form.value.client_id?.value : form.value.client_id,
    company_id: user.company?.id,
    branch_id: user.branch?.id,
    user_id: user.id
  }
  
  // Convert undefined values to null and ensure proper data types for Laravel compatibility
  const callData = Object.fromEntries(
    Object.entries(rawCallData).map(([key, value]) => {
      if (value === undefined) return [key, null]
      
      // Convert call_type_id to string as expected by backend
      if (key === 'call_type_id' && value !== null) {
        return [key, String(value)]
      }
      
      return [key, value]
    })
  )
  
  emit('save', callData)
}

function showHelp() {
  window.open('/help/call-capture-help.html', '_blank', 'width=800,height=600,scrollbars=yes,resizable=yes')
}
</script>

<style scoped>
.professional-form {
  max-height: 90vh;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  box-sizing: border-box;
}

.professional-form * {
  box-sizing: border-box;
}

.professional-form .q-card-section {
  overflow-x: hidden;
}

.professional-form .row {
  max-width: 100%;
}

/* Responsive modal sizing */
.responsive-modal {
  width: 95vw;
  max-width: 1400px;
  min-width: 300px;
  height: auto;
  max-height: 90vh;
}

/* Desktop and large screens */
@media (min-width: 1200px) {
  .responsive-modal {
    width: 1200px;
    min-height: 600px;
  }
}

/* Medium screens */
@media (min-width: 768px) and (max-width: 1199px) {
  .responsive-modal {
    width: 90vw;
    min-height: 500px;
  }
}

/* Small screens and tablets */
@media (max-width: 767px) {
  .responsive-modal {
    width: 95vw;
    height: 90vh;
    margin: 5vh 2.5vw;
  }
}

.professional-form-content {
  max-height: 80vh;
  overflow-y: auto;
}

.ultra-compact-form {
  max-height: 75vh;
  overflow-y: auto;
}

/* Ultra compact field styling */
.ultra-compact-form .q-field--dense .q-field__control {
  height: 32px;
  min-height: 32px;
}

.ultra-compact-form .q-field--dense .q-field__marginal {
  height: 32px;
}

.ultra-compact-form .q-field__label {
  font-size: 11px;
}

.ultra-compact-form .q-field__control {
  font-size: 12px;
}

/* Ultra compact spacing */
.ultra-compact-form .q-mb-sm {
  margin-bottom: 4px;
}

.ultra-compact-form .q-gutter-sm > * + * {
  margin-left: 4px;
}

.ultra-compact-form .q-gutter-xs > * + * {
  margin-left: 2px;
}

/* Ultra compact checkboxes */
.ultra-compact-form .q-checkbox {
  font-size: 11px;
}

.ultra-compact-form .q-checkbox__inner {
  width: 16px;
  height: 16px;
}

/* Ultra compact chips */
.ultra-compact-form .q-chip--xs {
  font-size: 10px;
  height: 20px;
  padding: 0 6px;
}

/* Caption text */
.ultra-compact-form .text-caption {
  font-size: 10px;
  line-height: 1.2;
}

/* Header gradient */
.bg-gradient-to-r {
  background: linear-gradient(135deg, var(--q-primary) 0%, var(--q-secondary) 100%);
}

/* Card sections */
.professional-form .q-card {
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.professional-form .q-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

/* Dense form fields */
.professional-form .q-field--dense .q-field__control {
  height: 40px;
}

.professional-form .q-field--dense .q-field__marginal {
  height: 40px;
}

/* Professional spacing */
.professional-form .q-gutter-md > * + * {
  margin-left: 16px;
}

.professional-form .q-mt-sm {
  margin-top: 8px;
}

.professional-form .q-mt-md {
  margin-top: 16px;
}

.professional-form .q-mb-md {
  margin-bottom: 16px;
}

.professional-form .q-py-sm {
  padding-top: 8px;
  padding-bottom: 8px;
}

.professional-form .q-pt-md {
  padding-top: 16px;
}

.professional-form .q-pa-md {
  padding: 16px;
}

/* Section headers */
.professional-form .text-subtitle1 {
  font-weight: 600;
  font-size: 16px;
}

/* Chip styling */
.professional-form .q-chip {
  border-radius: 6px;
  transition: all 0.2s ease;
  cursor: pointer;
}

.professional-form .q-chip:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

/* Responsive columns */
@media (max-width: 768px) {
  .professional-form .col-md-4,
  .professional-form .col-md-6,
  .professional-form .col-md-8 {
    width: 100%;
    margin-bottom: 8px;
  }
}

/* Form validation styling */
.professional-form .q-field--error .q-field__control {
  border-color: var(--q-negative) !important;
}

.professional-form .q-field--focused .q-field__control {
  border-color: var(--q-primary) !important;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.1);
}

/* Tab styling for advanced sections */
.professional-form .q-tabs {
  border-radius: 6px;
  overflow: hidden;
}

.professional-form .q-tab {
  font-weight: 500;
}

.professional-form .q-tab--active {
  background-color: rgba(25, 118, 210, 0.1);
}

.compact-form .q-tab {
  font-size: 12px !important;
  padding: 8px 12px !important;
  min-height: 32px !important;
}

.compact-form .q-tab-panels {
  max-height: 60vh;
  overflow-y: auto;
}

.compact-form .q-tab-panel {
  padding: 4px !important;
}

.compact-form .q-card {
  margin-bottom: 4px !important;
}

.compact-form .q-item {
  padding: 4px 12px !important;
  min-height: 32px !important;
}

/* Compact buttons */
.compact-form .q-btn {
  padding: 6px 12px !important;
  font-size: 13px !important;
}

/* Reduce checkbox/radio spacing */
.compact-form .q-checkbox, .compact-form .q-radio {
  margin: 2px 0 !important;
}

/* Compact chip buttons for satisfaction levels */
.compact-form .q-pa-sm {
  padding: 4px !important;
}

/* Reduce separator margin */
.compact-form .q-separator {
  margin: 4px 0 !important;
}
</style>