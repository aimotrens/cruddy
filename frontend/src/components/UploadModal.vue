<script lang="ts" setup>
import { ref } from "vue";
import { backendApiPostForm } from "@/lib/BackendApi";
import CruddyApi from "@/lib/CruddyApi";

const props = defineProps<{
  modalID: string;
  currentPath: string;
  onUploaded?: () => void;
  onError?: (message: string) => void;
}>();

const selectedFiles = ref<File[]>([]);
const isDragging = ref(false);
const isUploading = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

function joinPath(folder: string, name: string): string {
  const cleanFolder = folder.endsWith("/") ? folder.slice(0, -1) : folder;
  return `${cleanFolder}/${name}`;
}

function addFiles(files: FileList | null) {
  if (!files) {
    return;
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (
      !selectedFiles.value.some(
        (existing) => existing.name === file.name && existing.size === file.size,
      )
    ) {
      selectedFiles.value.push(file);
    }
  }
}

function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement;
  addFiles(input.files);
  input.value = "";
}

function onDrop(event: DragEvent) {
  isDragging.value = false;
  addFiles(event.dataTransfer?.files ?? null);
}

function removeFile(index: number) {
  selectedFiles.value.splice(index, 1);
}

function triggerFileSelect() {
  fileInput.value?.click();
}

function reset() {
  selectedFiles.value = [];
  isDragging.value = false;
}

async function uploadFiles() {
  if (selectedFiles.value.length === 0 || isUploading.value) {
    return;
  }

  isUploading.value = true;
  let uploadedAny = false;

  try {
    for (const file of selectedFiles.value) {
      const targetPath = joinPath(props.currentPath, file.name);
      const formData = new FormData();
      formData.append("file", file);

      await backendApiPostForm(CruddyApi.Upload(targetPath), formData, {
        onSuccess: () => {
          uploadedAny = true;
        },
        onError: (error?: Error) => {
          if (error) {
            props.onError?.(`${file.name}: ${error.message}`);
          }
        },
      });
    }

    if (uploadedAny) {
      props.onUploaded?.();
    }

    reset();
    const modal = document.getElementById(props.modalID) as HTMLDialogElement;
    modal?.close();
  } finally {
    isUploading.value = false;
  }
}
</script>

<template>
  <dialog :id="modalID" class="modal">
    <div class="modal-box w-11/12 max-w-2xl">
      <h3 class="font-bold text-lg mb-4">Dateien hochladen</h3>

      <div
        class="border-2 border-dashed rounded-box p-8 text-center cursor-pointer transition-colors"
        :class="
          isDragging
            ? 'border-primary bg-primary/10'
            : 'border-base-300 hover:border-primary'
        "
        @dragover.prevent="isDragging = true"
        @dragleave.prevent="isDragging = false"
        @drop.prevent="onDrop"
        @click="triggerFileSelect"
      >
        <i class="fa fa-cloud-arrow-up text-3xl mb-2 opacity-70" />
        <p class="font-medium">
          Dateien hierher ziehen oder klicken zum Auswählen
        </p>
        <p class="text-sm opacity-60 mt-1">Zielordner: {{ currentPath }}</p>
        <input
          ref="fileInput"
          type="file"
          multiple
          class="hidden"
          @change="onFileChange"
        />
      </div>

      <ul v-if="selectedFiles.length > 0" class="mt-4 space-y-2 max-h-48 overflow-y-auto">
        <li
          v-for="(file, index) in selectedFiles"
          :key="file.name + '-' + index"
          class="flex items-center justify-between bg-base-200 px-3 py-2 rounded-box text-sm"
        >
          <span class="truncate mr-3">
            <i class="fa fa-file mr-2 opacity-70" />
            {{ file.name }}
          </span>
          <button
            type="button"
            class="btn btn-ghost btn-xs"
            :disabled="isUploading"
            @click.stop="removeFile(index)"
          >
            <i class="fa fa-xmark" />
          </button>
        </li>
      </ul>

      <div class="modal-action">
        <button
          type="button"
          class="btn btn-primary mr-3"
          :disabled="selectedFiles.length === 0 || isUploading"
          @click="uploadFiles"
        >
          <span v-if="isUploading" class="loading loading-spinner loading-sm" />
          Hochladen
        </button>
        <form method="dialog">
          <button class="btn btn-secondary" :disabled="isUploading" @click="reset">
            Abbrechen
          </button>
        </form>
      </div>
    </div>
  </dialog>
</template>
