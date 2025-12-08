export interface LayoutItem {
  id: string;
  name: string;
  category: string;
  size: string;
  status: string;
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
    // layoutData can be: array, object with items/objects, or object with furniture
    const items = Array.isArray(data)
      ? data
      : data.furniture || data.items || data.objects || [];

    return items.map((item: any, index: number) => {
      let volume = 0;
      let name = "가구";
      let category = "기타";

      // New format: direct width, depth, height (cm units)
      if (item.width && item.depth && item.height) {
        const width = item.width * 10; // cm to mm
        const height = item.height * 10;
        const depth = item.depth * 10;
        volume = (width * height * depth) / 1000000000; // mm³ to m³
        name = item.name || item.type || "가구";

        // Get category from type if available
        if (item.type && MODEL_DIMENSIONS[item.type]) {
          category = MODEL_DIMENSIONS[item.type].category;
        } else {
          category = item.category || "기타";
        }
      }
      // Old format with dimensions object
      else if (item.dimensions) {
        volume =
          (item.dimensions.width *
            item.dimensions.height *
            item.dimensions.depth) /
          1000000;
        name = item.name || item.type || "가구";
        category = item.category || item.room || "기타";
      }
      // Fallback to MODEL_DIMENSIONS with scale
      else if (
        (item.modelId || item.type) &&
        MODEL_DIMENSIONS[item.modelId || item.type]
      ) {
        const baseDimensions = MODEL_DIMENSIONS[item.modelId || item.type];
        const scale = item.scale?.x || 1;
        const width = baseDimensions.width * scale;
        const height = baseDimensions.height * scale;
        const depth = baseDimensions.depth * scale;
        volume = (width * height * depth) / 1000000;
        name = baseDimensions.name;
        category = baseDimensions.category;
      }

      return {
        id: item.id || `item-${index}`,
        name,
        category,
        size: volume.toFixed(2),
        status: item.status || "take",
      };
    });
  } catch (error) {
    console.error("Failed to parse layoutData:", error);
    return [];
  }
};

export const calculateLayoutVolume = (layoutData: string): number => {
  const items = parseLayoutItems(layoutData);
  // Only count items that have status 'take' (default is 'take' if undefined)
  // Logic in Step3Details was to filter by status 'take'.
  // Ensuring we follow the same logic.
  const takingItems = items.filter((item) => item.status === "take");
  return takingItems.reduce((sum, item) => sum + parseFloat(item.size), 0);
};
