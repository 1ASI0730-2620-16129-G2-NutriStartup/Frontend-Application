<script setup>
import {useI18n} from "vue-i18n";
import {useRoute, useRouter} from "vue-router";
import useNutritionStore from "../../application/nutrition.store.js";
import {computed, onMounted, ref, watch} from "vue";
import {NutritionPlan} from "../../domain/model/nutrition-plan.entity.js";

const {t} = useI18n();
const route = useRoute();
const router = useRouter();
const store = useNutritionStore();
const { errors, addNutritionPlan, updateNutritionPlan } = store;
const validationError = ref('');

const form = ref({
  name: '', description: '',
  objective: '', startDate: '', endDate: '',
  status: 'Active'
});

const isEdit = computed(() => {
  return !!route.params.id;
});

const minimumEndDate = computed(() => {
  if (!form.value.startDate) return '';

  const [year, month, day] = form.value.startDate.split('-').map(Number);
  const nextDay = new Date(Date.UTC(year, month - 1, day + 1));
  return nextDay.toISOString().slice(0, 10);
});

watch(
  () => form.value.startDate,
  () => {
    if (minimumEndDate.value && (!form.value.endDate || form.value.endDate < minimumEndDate.value)) {
      form.value.endDate = minimumEndDate.value;
    }
    validationError.value = '';
  }
);

onMounted(() => {
  console.log("Mounted nutrition plan form");
  console.log(route.params.id);
  if (isEdit.value) {
    const nutritionPlan = getNutritionPlanById(route.params.id);
    if (nutritionPlan) {
      form.value.name = nutritionPlan.name;
      form.value.description = nutritionPlan.description;
      form.value.objective = nutritionPlan.objective;
      form.value.startDate = nutritionPlan.startDate.toISOString().slice(0, 10);
      form.value.endDate = nutritionPlan.endDate.toISOString().slice(0, 10);
      form.value.status = nutritionPlan.status;
    } else {
      router.push({ name: 'nutrition-plans' });
    }
  }
});

function getNutritionPlanById(id) {
  return store.getNutritionPlanById(id);
}

const saveNutritionPlan = () => {
  validationError.value = '';
  try {
    const nutritionPlan = new NutritionPlan({
      id: isEdit.value ? Number(route.params.id) : null,
      name: form.value.name,
      description: form.value.description,
      objective: form.value.objective,
      startDate: form.value.startDate,
      endDate: form.value.endDate,
      status: form.value.status
    });
    if (isEdit.value) {
      updateNutritionPlan(nutritionPlan);
    } else {
      addNutritionPlan(nutritionPlan);
    }
    navigateBack();
  } catch (error) {
    validationError.value = error.message;
  }
};

const navigateBack = () => {
  router.push({ name: 'nutrition-plans-nutritionist' });
};
</script>

<template>
  <div class="p-4 letter-style">
    <h1>{{ isEdit ? t('nutrition-plan.edit-title') : t('nutrition-plan.new-title') }}</h1>
    <form @submit.prevent="saveNutritionPlan">
      <div class="field mb-3">
        <label for="name">{{ t('nutrition-plans.name') }}</label>
        <pv-input-text id="name" v-model="form.name" class="w-full" required />
        <label for="description">{{ t('nutrition-plans.description') }}</label>
        <pv-input-text id="description" v-model="form.description" class="w-full" required />
        <label for="objective">{{ t('nutrition-plans.objective') }}</label>
        <pv-input-text id="objective" v-model="form.objective" class="w-full" required />
        <div class="field mb-3">
          <label for="startDate">{{ t('nutrition-plans.start-date') }}</label>
          <input
              id="startDate"
              v-model="form.startDate"
              class="w-full"
              type="date"
              required
          />
        </div>
        <div class="field mb-3">
          <label for="endDate">{{ t('nutrition-plans.end-date') }}</label>
          <input
              id="endDate"
              v-model="form.endDate"
              class="w-full"
              type="date"
              :min="minimumEndDate"
              required
          />
        </div>
        <div v-if="isEdit">
          <label for="status">{{ t('nutrition-plans.status') }}</label>
          <select id="status" v-model="form.status" class="w-full" required>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>
      <pv-button :label="t('nutrition-plan.save')" icon="pi pi-save" type="submit" />
      <pv-button
          :label="t('nutrition-plan.cancel')"
          class="ml-2"
          saverity="secondary"
          typeof="button"
          @click="navigateBack" />
    </form>
    <div v-if="validationError" class="text-red-500 mt-3" role="alert">
      {{ validationError }}
    </div>
    <div v-if="errors.length" class="text-red-500 mt-3">
      {{ t('errors.occurred') }}:
      {{ errors.map(e => e.message).join(', ') }}
    </div>
  </div>
</template>

<style scoped>
h1 {
  font-family: sans-serif;
  color: #154d37;
}
</style>
