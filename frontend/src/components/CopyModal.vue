<script lang="ts" setup>
import { ref, watch } from "vue";
import type FilesystemItem from "@/dto/FilesystemItem";
import { backendApiPost } from "@/lib/BackendApi";
import CruddyApi from "@/lib/CruddyApi";
import type { TargetFolderOption } from "@/components/MoveModal.vue";

const props = defineProps<{
  modalID: string;
  item: FilesystemItem;
  targetFolders: TargetFolderOption[];
  onCopied?: () => void;
  onError?: (message: string) => void;
}>();

const selectedFolder = ref("");

watch(
  () => props.targetFolders,
  (folders) => {
    if (!folders.some((f) => f.path === selectedFolder.value)) {
      selectedFolder.value = "";
    }
  },
  { immediate: true },
);

function joinPath(folder: string, name: string): string {
  const cleanFolder = folder.endsWith("/") ? folder.slice(0, -1) : folder;
  return `${cleanFolder}/${name}`;
}

async function copyItem() {
  if (!selectedFolder.value) {
    return;
  }

  const targetPath = joinPath(selectedFolder.value, props.item.name);

  await backendApiPost(CruddyApi.Copy(props.item.filePath, targetPath), {
    onSuccess: () => {
      selectedFolder.value = "";
      props.onCopied?.();
    },
    onError: (error?: Error) => {
      if (error) {
        props.onError?.(error.message);
      }
    },
  });
}
</script>

<template>
  <dialog :id="modalID" class="modal">
    <div class="modal-box w-11/12 max-w-5xl">
      <h3 class="font-bold text-lg mb-2">Element kopieren</h3>
      <div class="space-y-3">
        <div>
          Wohin soll die Datei <strong>{{ item.name }}</strong> kopiert werden?
        </div>
        <select
          v-if="targetFolders.length > 0"
          v-model="selectedFolder"
          class="select select-bordered w-full max-w-xs"
        >
          <option disabled value="">Zielordner auswählen</option>
          <option
            v-for="folder in targetFolders"
            :key="folder.path"
            :value="folder.path"
          >
            {{ folder.label }}
          </option>
        </select>
        <div v-else class="text-sm opacity-70">
          Keine Zielordner in diesem Verzeichnis verfügbar.
        </div>
      </div>
      <div class="modal-action">
        <form method="dialog">
          <button
            class="btn btn-primary mr-3"
            :disabled="!selectedFolder"
            @click="copyItem"
          >
            Kopieren
          </button>
          <button class="btn btn-secondary">Abbrechen</button>
        </form>
      </div>
    </div>
  </dialog>
</template>
