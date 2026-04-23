import { FirebaseError } from "firebase/app";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { requireFirestore } from "@/lib/firebase/client";
import { toDate } from "@/lib/firebase/mappers";
import { Product } from "@/types";

const PRODUCTS_COLLECTION = "products";
const EXPECTED_PROJECT_ID = "eslam-54b77";
const MAX_DATA_URL_LENGTH = 700_000;

function loadImageElement(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Unable to decode the selected image file."));
    image.src = src;
  });
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Unable to read the selected image file."));
    reader.readAsDataURL(file);
  });
}

async function compressImageToDataUrl(file: File) {
  const source = await readFileAsDataUrl(file);
  const image = await loadImageElement(source);
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to create a canvas context for image compression.");
  }

  const maxDimension = 480;
  const largestSide = Math.max(image.width, image.height);
  const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;

  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const attempts = [
    { format: "image/webp", quality: 0.78 },
    { format: "image/webp", quality: 0.62 },
    { format: "image/jpeg", quality: 0.58 },
    { format: "image/jpeg", quality: 0.42 },
  ] as const;

  for (const attempt of attempts) {
    const result = canvas.toDataURL(attempt.format, attempt.quality);
    if (result.length <= MAX_DATA_URL_LENGTH) {
      return result;
    }
  }

  throw new Error(
    "The compressed image is still too large for Firestore. Please choose a smaller image.",
  );
}

function logProductError(error: unknown, details: Record<string, unknown>) {
  if (error instanceof FirebaseError) {
    console.error("[firebase/products] Firestore request failed", {
      code: error.code,
      message: error.message,
      customData: error.customData,
      ...details,
    });
    return;
  }

  if (error instanceof Error) {
    console.error("[firebase/products] Unexpected product error", {
      message: error.message,
      stack: error.stack,
      ...details,
    });
    return;
  }

  console.error("[firebase/products] Unknown product error", {
    error,
    ...details,
  });
}

export function subscribeToProducts(
  callback: (products: Product[]) => void,
  onError?: (message: string) => void,
) {
  const database = requireFirestore();
  const productsQuery = query(
    collection(database, PRODUCTS_COLLECTION),
    orderBy("createdAt", "desc"),
  );

  return onSnapshot(
    productsQuery,
    (snapshot) => {
      const nextProducts = snapshot.docs.map((item) => {
        const data = item.data();

        return {
          id: item.id,
          name: data.name || "Untitled product",
          price: Number(data.price ?? 0),
          imageUrl: data.imageUrl || "",
          storagePath: data.storagePath || "",
          createdAt: toDate(data.createdAt),
        } satisfies Product;
      });

      callback(nextProducts);
    },
    (error) => {
      logProductError(error, {
        action: "subscribe",
        collection: PRODUCTS_COLLECTION,
        projectId: database.app.options.projectId,
        location: "nam5",
      });
      onError?.(error.message);
    },
  );
}

export async function createProduct(payload: {
  name: string;
  price: number;
  imageFile: File;
}) {
  const database = requireFirestore();
  const projectId = database.app.options.projectId;

  if (projectId !== EXPECTED_PROJECT_ID) {
    throw new Error(
      `Firebase project mismatch. Expected "${EXPECTED_PROJECT_ID}" but got "${projectId ?? "undefined"}".`,
    );
  }

  try {
    const imageUrl = await compressImageToDataUrl(payload.imageFile);

    const documentRef = await addDoc(collection(database, PRODUCTS_COLLECTION), {
      name: payload.name.trim(),
      price: payload.price,
      imageUrl,
      storagePath: "",
      createdAt: serverTimestamp(),
    });

    console.info("[firebase/products] Product synced to Firestore", {
      id: documentRef.id,
      collection: PRODUCTS_COLLECTION,
      projectId,
      location: "nam5",
    });
  } catch (error) {
    logProductError(error, {
      action: "create",
      collection: PRODUCTS_COLLECTION,
      projectId,
      location: "nam5",
      online: typeof navigator !== "undefined" ? navigator.onLine : "unknown",
      imageName: payload.imageFile.name,
      imageSize: payload.imageFile.size,
    });

    if (error instanceof FirebaseError) {
      throw new Error(`Firestore write failed: ${error.code} - ${error.message}`);
    }

    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Unable to create product in Firestore.");
  }
}

export async function updateProductPrice(productId: string, price: number) {
  const database = requireFirestore();
  await updateDoc(doc(database, PRODUCTS_COLLECTION, productId), { price });
}

export async function deleteProduct(productId: string) {
  const database = requireFirestore();
  await deleteDoc(doc(database, PRODUCTS_COLLECTION, productId));
}
