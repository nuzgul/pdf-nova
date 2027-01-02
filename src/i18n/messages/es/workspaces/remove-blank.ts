import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: 'Ajustes de detección',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro:
      'Las páginas cuya cobertura de tinta sea igual o inferior al umbral se marcan como en blanco. Revíselas antes de eliminarlas.',
    // Ink coverage threshold
    threshold: 'Umbral de cobertura de tinta',
    // Strict
    strict: 'Estricto',
    // Permissive
    permissive: 'Permisivo',
    // Ignore page edges
    ignoreEdges: 'Ignorar los bordes de la página',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: 'Omite los bordes del escáner, los agujeros de perforación y las sombras de los bordes.',
    // Detection result
    resultTitle: 'Resultado de la detección',
    blank: {
      // one: {count} blank
      one: '{count} en blanco',
      // other: {count} blanks
      other: '{count} en blanco',
    },
    // Analysing pages… {done} of {total}
    analysing: 'Analizando las páginas… {done} de {total}',
    analysed: {
      // one: {count} page analysed on this device.
      one: '{count} página analizada en este dispositivo.',
      // other: {count} pages analysed on this device.
      other: '{count} páginas analizadas en este dispositivo.',
    },
  },
  triage: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Page triage
    title: 'Clasificación de páginas',
    // Click a page to keep or remove it
    hint: 'Haga clic en una página para conservarla o eliminarla',
    // Remove
    remove: 'Eliminar',
    // Remove · {coverage}
    removeCoverage: 'Eliminar · {coverage}',
    // {coverage} ink
    ink: '{coverage} de tinta',
  },
  summary: {
    // Summary
    title: 'Resumen',
    // Original
    original: 'Original',
    // Cleaned
    cleaned: 'Limpio',
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // Pages to remove
    toRemove: 'Páginas que eliminar',
    run: {
      // one: Remove {count} blank page & Download
      one: 'Eliminar {count} página en blanco y descargar',
      // other: Remove {count} blank pages & Download
      other: 'Eliminar {count} páginas en blanco y descargar',
    },
    // Download removal log
    downloadLog: 'Descargar el registro de eliminación',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: 'No hay páginas marcadas para eliminar.',
    // Every page is marked blank — keep at least one page.
    allBlank: 'Todas las páginas están marcadas como en blanco: conserve al menos una página.',
    // Reading file…
    reading: 'Leyendo el archivo…',
    removing: {
      // one: Removing {count} page…
      one: 'Eliminando {count} página…',
      // other: Removing {count} pages…
      other: 'Eliminando {count} páginas…',
    },
    // cleaned
    suffixCleaned: 'limpio',
    // blank_pages_log
    suffixLog: 'registro_paginas_en_blanco',
    // document
    defaultName: 'documento',
  },
  log: {
    // Blank page removal log — {name}
    title: 'Registro de eliminación de páginas en blanco — {name}',
    // Threshold: ink coverage <= {threshold}
    threshold: 'Umbral: cobertura de tinta <= {threshold}',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: 'Umbral: cobertura de tinta <= {threshold} (se ignoran los bordes de la página)',
    // Page
    columnPage: 'Página',
    // Ink coverage
    columnInk: 'Cobertura de tinta',
    // Action
    columnAction: 'Acción',
    // n/a
    notAvailable: 'n/d',
    // REMOVED
    removed: 'ELIMINADA',
    // kept
    kept: 'conservada',
  },
};

export default removeBlank;
