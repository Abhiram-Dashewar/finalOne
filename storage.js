/* =========================================================
   storage.js — persistence layer
   Wraps LocalStorage behind a tiny API so it can later be
   swapped for fetch() calls against a real backend.

   API:
     StorageService.isPersistent()
     StorageService.loadProjects()
     StorageService.addProject(project)   -> { ok, persisted, projects } | { ok:false, error }
     StorageService.removeProject(id)     -> boolean
     StorageService.clearProjects()       -> boolean
   ========================================================= */
(function (window) {
  'use strict';

  var PREFIX = 'onyxGilded.marketplace.v1';
  var PROJECTS_KEY = PREFIX + '.projects';

  /* Remember projects in RAM when LocalStorage is blocked
     (private mode, file:// restrictions, quota errors). */
  var memoryProjects = null;

  var storageAvailable = (function () {
    try {
      var probe = PREFIX + '.probe';
      window.localStorage.setItem(probe, '1');
      window.localStorage.removeItem(probe);
      return true;
    } catch (error) {
      return false;
    }
  })();

  function readRaw(key) {
    if (!storageAvailable) return null;
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function loadProjects() {
    var raw = readRaw(PROJECTS_KEY);
    if (raw === null || raw === undefined) {
      return memoryProjects ? memoryProjects.slice() : [];
    }
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  function writeProjects(list) {
    if (!storageAvailable) {
      memoryProjects = list.slice();
      return { ok: true, persisted: false };
    }
    try {
      window.localStorage.setItem(PROJECTS_KEY, JSON.stringify(list));
      memoryProjects = null;
      return { ok: true, persisted: true };
    } catch (error) {
      memoryProjects = list.slice();
      return { ok: false, persisted: false, error: 'STORAGE_FULL' };
    }
  }

  function addProject(project) {
    if (!project || !project.id) {
      return { ok: false, error: 'Invalid project data.' };
    }
    var list = loadProjects();
    list.unshift(project);
    var result = writeProjects(list);

    if (result.ok) {
      return { ok: true, persisted: result.persisted, projects: list };
    }

    return {
      ok: false,
      persisted: false,
      error: 'Local storage is full. Try again with fewer or smaller images.'
    };
  }

  function removeProject(id) {
    var list = loadProjects().filter(function (project) {
      return project.id !== id;
    });
    var result = writeProjects(list);
    return result.ok;
  }

  function clearProjects() {
    if (storageAvailable) {
      try {
        window.localStorage.removeItem(PROJECTS_KEY);
      } catch (error) {
        /* ignore */
      }
    }
    memoryProjects = null;
    return true;
  }

  window.StorageService = {
    isPersistent: function () { return storageAvailable; },
    loadProjects: loadProjects,
    addProject: addProject,
    removeProject: removeProject,
    clearProjects: clearProjects
  };
})(window);