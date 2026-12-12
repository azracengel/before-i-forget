"use strict";

const PhotoStorage = (function () {
    const DATABASE_NAME = "before-i-forget-photos";
    const DATABASE_VERSION = 1;
    const STORE_NAME = "photos";
    let databasePromise;

    function openDatabase() {
        if (databasePromise) return databasePromise;

        databasePromise = new Promise(function (resolve, reject) {
            if (!window.indexedDB) {
                reject(new Error("Photo storage is not available in this browser."));
                return;
            }

            const request = window.indexedDB.open(
                DATABASE_NAME,
                DATABASE_VERSION
            );

            request.onupgradeneeded = function () {
                const database = request.result;

                if (!database.objectStoreNames.contains(STORE_NAME)) {
                    database.createObjectStore(STORE_NAME, {
                        keyPath: "id"
                    });
                }
            };

            request.onsuccess = function () {
                resolve(request.result);
            };

            request.onerror = function () {
                reject(request.error || new Error("Could not open photo storage."));
            };

            request.onblocked = function () {
                reject(new Error("Photo storage is busy. Close other app tabs and try again."));
            };
        }).catch(function (error) {
            databasePromise = null;
            throw error;
        });

        return databasePromise;
    }

    async function save(file, ownerType, ownerId) {
        const database = await openDatabase();
        const id = crypto.randomUUID();
        const record = {
            id: id,
            ownerType: ownerType,
            ownerId: ownerId,
            name: file.name || "photograph",
            type: file.type,
            blob: file,
            createdAt: new Date().toISOString()
        };

        return new Promise(function (resolve, reject) {
            const transaction = database.transaction(STORE_NAME, "readwrite");
            transaction.objectStore(STORE_NAME).put(record);

            transaction.oncomplete = function () {
                resolve(id);
            };

            transaction.onerror = function () {
                reject(transaction.error || new Error("Could not save this photograph."));
            };

            transaction.onabort = function () {
                reject(transaction.error || new Error("Could not save this photograph."));
            };
        });
    }

    async function get(id) {
        if (!id) return null;

        const database = await openDatabase();

        return new Promise(function (resolve, reject) {
            const transaction = database.transaction(STORE_NAME, "readonly");
            const request = transaction.objectStore(STORE_NAME).get(id);

            request.onsuccess = function () {
                resolve(request.result || null);
            };

            request.onerror = function () {
                reject(request.error || new Error("Could not read this photograph."));
            };
        });
    }

    async function remove(id) {
        if (!id) return;

        const database = await openDatabase();

        return new Promise(function (resolve, reject) {
            const transaction = database.transaction(STORE_NAME, "readwrite");
            transaction.objectStore(STORE_NAME).delete(id);

            transaction.oncomplete = resolve;
            transaction.onerror = function () {
                reject(transaction.error || new Error("Could not remove this photograph."));
            };
            transaction.onabort = function () {
                reject(transaction.error || new Error("Could not remove this photograph."));
            };
        });
    }

    return {
        save: save,
        get: get,
        remove: remove
    };
})();
