import { CustomFurnitureData } from "../CustomFurnitureModal";

// [ 1. 앞으로 백엔드에서 받아올 가구 목록 데이터의 예시(mock)를 만듭니다 ]
const FURNITURE_LIST = [
  { modelId: "bed", name: "침대", imageUrl: "/path/to/bed-icon.png" },
  { modelId: "table", name: "책상", imageUrl: "/path/to/table-icon.png" },
  // { modelId: "chair", name: "의자", imageUrl: '/path/to/chair-icon.png' },
  { modelId: "macbook", name: "맥북", imageUrl: "/path/to/macbook-icon.png" },
];

// props의 타입 정의
interface ObjectLibraryProps {
  myFurniture: CustomFurnitureData[]; // [추가]
  onAddItem: (
    item:
      | { type: "default"; modelId: string }
      | { type: "custom"; data: CustomFurnitureData }
  ) => void; // [수정]
  onOpenCustomModal: () => void;
}

export default function ObjectLibrary({
  myFurniture,
  onAddItem,
  onOpenCustomModal,
}: ObjectLibraryProps) {
  return (
    <aside className="w-80 flex flex-col border-r border-white/10 dark:border-white/10 bg-gray-900">
      <div className="flex items-center justify-between px-6 pt-5 pb-3">
        <h2 className="text-xl font-bold text-white">Object Library</h2>
      </div>

      <div className="px-4 py-2">
        <button
          onClick={onOpenCustomModal}
          className="w-full py-2 px-4 bg-amber-600 rounded text-black font-bold hover:bg-amber-700 transition-colors flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined">add</span>내 가구 추가하기
        </button>
      </div>

      <div className="px-4 py-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500">
            search
          </span>
          <input
            className="w-full bg-black/20 text-white placeholder-gray-500 border border-white/20 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="Search"
            type="text"
          />
        </div>
      </div>

      {/* 스크롤 가능한 영역 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 내 가구 섹션 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 px-2 mb-2">
            내 가구
          </h3>
          {myFurniture.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {myFurniture.map((item, index) => (
                <div
                  key={`custom-${index}`}
                  onClick={() => onAddItem({ type: "custom", data: item })}
                  className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-800 p-3 cursor-pointer hover:bg-blue-600/30 transition-colors"
                >
                  <div className="size-10 rounded-lg bg-blue-800/50 shrink-0 flex items-center justify-center">
                    <span className="material-symbols-outlined">chair</span>
                  </div>
                  <div className="overflow-hidden">
                    <h3 className="text-sm font-semibold text-white truncate">
                      {item.name}
                    </h3>
                    <p className="text-xs text-gray-400 truncate">
                      {item.width}x{item.depth}x{item.height}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-24 flex items-center justify-center text-gray-500 text-sm border border-dashed border-gray-600 rounded-lg">
              아직 추가된 가구가 없습니다.
            </div>
          )}
        </div>

        {/* 구분선 */}
        <hr className="border-t border-gray-700 my-4" />

        {/* 기본 가구 섹션 */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 px-2 mb-2">
            기본 가구
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {FURNITURE_LIST.map((item) => (
              <div
                key={item.modelId}
                onClick={() =>
                  onAddItem({ type: "default", modelId: item.modelId })
                }
                className="flex items-center gap-3 rounded-lg border border-gray-700 bg-gray-800 p-3 cursor-pointer hover:bg-blue-600/30 transition-colors"
              >
                {/* [백엔드 연동] TODO: item.imageUrl을 실제 아이콘 이미지로 사용해야 합니다 */}
                <div className="size-10 rounded-lg bg-gray-600 shrink-0"></div>
                <h3 className="text-sm font-semibold text-white">
                  {item.name}
                </h3>
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
