export interface LayoutItem {
  id: string;
  name: string;
  category: string;
  size: string;
  status: string;
  memo?: string;
}

// Model dimensions in mm (width, height, depth)
export const MODEL_DIMENSIONS: {
  [key: string]: {
    width: number;
    height: number;
    depth: number;
    name: string;
    category: string;
  };
} = {
  bed: { width: 2000, height: 500, depth: 1500, name: "침대", category: "침실" },
  chair: { width: 500, height: 900, depth: 500, name: "의자", category: "거실" },
  sofa: { width: 2000, height: 850, depth: 900, name: "소파", category: "거실" },
  table: { width: 1500, height: 750, depth: 900, name: "테이블", category: "거실" },
  desk: { width: 1200, height: 750, depth: 600, name: "책상", category: "서재" },
  wardrobe: {
    width: 1200,
    height: 2000,
    depth: 600,
    name: "옷장",
    category: "침실",
  },
  tv: { width: 1200, height: 700, depth: 100, name: "TV", category: "거실" },
  refrigerator: {
    width: 700,
    height: 1800,
    depth: 700,
    name: "냉장고",
    category: "주방",
  },
  washing_machine: {
    width: 600,
    height: 850,
    depth: 650,
    name: "세탁기",
    category: "주방",
  },
  bookshelf: {
    width: 900,
    height: 1800,
    depth: 300,
    name: "책장",
    category: "서재",
  },
};

// Calculate weight and items from layoutData
export const parseLayoutItems = (layoutData: string): LayoutItem[] => {
  try {
    const data = JSON.parse(layoutData);

    // 1. Improved extraction logic (same as RequestFormContext)
    // 1. Improved extraction logic (Merge Active & Disposed)
    // - Active items are in 'store.furniture' (or 'placedItems')
    // - Disposed items are removed from canvas, so they ONLY exist in 'inventory' with status='disposed'

    let activeItems: any[] = [];
    if (Array.isArray(data)) {
      activeItems = data;
    } else {
      activeItems =
        data.store?.furniture ||
        data.furniture ||
        data.placedItems ||
        data.items ||
        data.objects ||
        [];
    }

    // Extract disposed items from inventory if available
    let disposedInventoryItems: any[] = [];
    if (data.inventory && Array.isArray(data.inventory)) {
      disposedInventoryItems = data.inventory.filter((item: any) =>
        item.status === 'disposed' ||
        item.status === 'dispose' ||
        item.disposed === true ||
        item.isDisposed === true
      );
    }

    // Merge lists (Active + Disposed)
    // Use Set to avoid potential duplicates if an item is somehow in both lists (though unlikely if logic is correct)
    const allItems = [...activeItems];
    const activeIds = new Set(activeItems.map((i: any) => i.id));

    disposedInventoryItems.forEach((item) => {
      if (item.id && !activeIds.has(item.id)) {
        allItems.push(item);
      }
    });

    // Process the merged list
    const items = allItems;

    return items.map((item: any, index: number) => {
      let volume = 0;
      let name = "가구";
      let category = "기타";

      // 2. Smart unit normalization
      const normalizeToMeters = (val: number) => {
        if (typeof val !== 'number') return 0;
        if (val > 500) return val / 1000; // Assume mm
        if (val >= 10) return val / 100;  // Assume cm
        return val; // Assume m
      };

      // Handle dims/dimensions array
      const dimsArray = item.dims || item.dimensions;
      if (dimsArray && Array.isArray(dimsArray) && dimsArray.length === 3) {
        const w = normalizeToMeters(dimsArray[0]);
        const h = normalizeToMeters(dimsArray[1]);
        const d = normalizeToMeters(dimsArray[2]);
        volume = w * h * d;
        name = item.name || item.type || "가구";

        // Try to deduce category
        if (item.type && MODEL_DIMENSIONS[item.type]) {
          category = MODEL_DIMENSIONS[item.type].category;
        } else {
          category = item.category || "기타";
        }
      }
      // Handle individual properties
      else if (
        typeof item.width === 'number' &&
        typeof item.depth === 'number' &&
        typeof item.height === 'number'
      ) {
        const w = normalizeToMeters(item.width);
        const h = normalizeToMeters(item.height);
        const d = normalizeToMeters(item.depth);
        volume = w * h * d;
        name = item.name || item.type || "가구";

        if (item.type && MODEL_DIMENSIONS[item.type]) {
          category = MODEL_DIMENSIONS[item.type].category;
        } else {
          category = item.category || "기타";
        }
      }
      // Fallback: use dimensions object
      else if (item.dimensions && !Array.isArray(item.dimensions)) {
        const w = normalizeToMeters(item.dimensions.width || 0);
        const h = normalizeToMeters(item.dimensions.height || 0);
        const d = normalizeToMeters(item.dimensions.depth || 0);
        volume = w * h * d;
        name = item.name || item.type || "가구";
        category = item.category || item.room || "기타";
      }
      // Fallback: Model ID
      else if (
        (item.modelId || item.type) &&
        MODEL_DIMENSIONS[item.modelId || item.type]
      ) {
        const baseDimensions = MODEL_DIMENSIONS[item.modelId || item.type];
        const scale = item.scale?.x || 1;
        const width = baseDimensions.width * scale / 1000; // convert mm consts to m
        const height = baseDimensions.height * scale / 1000;
        const depth = baseDimensions.depth * scale / 1000;
        volume = width * height * depth;
        name = baseDimensions.name;
        category = baseDimensions.category;
      }

      // 3. Determine status (take vs disposed vs new)
      let status = "take"; // Default

      // Check for explicit status strings or boolean flags
      if (
        item.status === "disposed" ||
        item.status === "dispose" || // Handle 'dispose' verb
        item.disposed === true ||
        item.isDisposed === true
      ) {
        status = "disposed";
      } else if (item.status === "new" || item.isNew === true) {
        status = "new";
      }

      return {
        id: item.id || `item-${index}`,
        name,
        category,
        size: volume.toFixed(2),
        status,
        memo: item.memo, // Include memo field
      };
    });
  } catch (error) {
    console.error("Failed to parse layoutItems:", error);
    return [];
  }
};

export const calculateLayoutVolume = (layoutData: string): number => {
  const items = parseLayoutItems(layoutData);
  // Only count items that have status 'take'
  // 'disposed' and 'new' items are excluded from volume calculation
  const takingItems = items.filter((item) => item.status === "take");
  return takingItems.reduce((sum, item) => sum + parseFloat(item.size), 0);
};
