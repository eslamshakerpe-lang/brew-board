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

  const maxDimension = 720;
  const largestSide = Math.max(image.width, image.height);
  const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;

  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const attempts = [
    { format: "image/webp", quality: 0.85 },
    { format: "image/webp", quality: 0.75 },
    { format: "image/jpeg", quality: 0.7 },
    { format: "image/jpeg", quality: 0.6 },
  ] as const;

  for (const attempt of attempts) {
    const result = canvas.toDataURL(attempt.format, attempt.quality);
    if (result.length <= MAX_DATA_URL_LENGTH) {
      return result;
    }
  }

  throw new Error("The image is too large even after compression.");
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
          name: String(data.name ?? "Untitled product"),
          price: Number(data.price ?? 0),
          imageUrl: String(data.imageUrl ?? ""),
          createdAt: toDate(data.createdAt),
        } satisfies Product;
      });

      callback(nextProducts);
    },
    (error) => {
      console.error("[firebase/products] subscribeToProducts failed:", error);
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
  const imageUrl = await compressImageToDataUrl(payload.imageFile);

  await addDoc(collection(database, PRODUCTS_COLLECTION), {
    name: payload.name.trim(),
    price: payload.price,
    imageUrl,
    createdAt: serverTimestamp(),
  });
}

export async function updateProductPrice(productId: string, price: number) {
  const database = requireFirestore();
  await updateDoc(doc(database, PRODUCTS_COLLECTION, productId), { price });
}

export async function deleteProduct(productId: string) {
  const database = requireFirestore();
  await deleteDoc(doc(database, PRODUCTS_COLLECTION, productId));
}
