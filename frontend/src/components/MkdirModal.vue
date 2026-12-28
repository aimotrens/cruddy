<script lang="ts" setup>
import { computed, ref } from "vue";
import { backendApiPost } from "@/lib/BackendApi";
import CruddyApi from "@/lib/CruddyApi";

const props = defineProps<{
  modalID: string;
  currentPath: string;
  onCreated?: () => void;
  onError?: (message: string) => void;
}>();

const folderName = ref("");

const trimmedName = computed(() => folderName.value.trim());
const isValid = computed(
  () => trimmedName.value.length > 0 && !trimmedName.value.includes("/"),
);

function joinPath(folder: string, name: string): string {
  const cleanFolder = folder.endsWith("/") ? folder.slice(0, -1) : folder;
  return `${cleanFolder}/${name}`;
}

async function createFolder() {
  if (!isValid.value) {
    return;
  }

  const targetPath = joinPath(props.currentPath, trimmedName.value);

  await backendApiPost(CruddyApi.Mkdir(targetPath), {
    onSuccess: () => {
      folderName.value = "";
      props.onCreated?.();
    },
    onError: (error?: Error) => {
      if (error) {
        props.onError?.(error.message);
      }
    },
  });
}

function reset() {
  folderName.value = "";
}
</script>

<template>
  <dialog :id="modalID" class="modal">
    <div class="modal-box w-11/12 max-w-md">
      <h3 class="font-bold text-lg mb-4">Neuen Ordner erstellen</h3>
      <div class="space-y-2">
        <label class="label p-0">
          <span class="label-text">Ordnername</span>
        </label>
        <input
          v-model="folderName"
          type="text"
          placeholder="z. B. Dokumente"
          class="input input-bordered w-full"
        />
        <p v-if="trimmedName.includes('/')" class="text-error text-xs">
          Der Ordnername darf kein „/“ enthalten.
        </p>
      </div>
      <div class="modal-action">
        <form method="dialog">
          <button
            class="btn btn-primary mr-3"
            :disabled="!isValid"
            @click="createFolder"
          >
            Erstellen
          </button>
          <button class="btn btn-secondary" @click="reset">Abbrechen</button>
        </form>
      </div>
    </div>
  </dialog>
</template>
