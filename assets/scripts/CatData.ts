export interface CatData {
    id: number;
    name: string;
    imagePath: string;
    x: number; // 相对坐标 0-1
    y: number; // 相对坐标 0-1
    found: boolean;
}

// 测试用猫数据，使用H5项目中的坐标信息
export const testCatsData = [
    { id: 1, name: '小花', imagePath: 'cat1', x: 0.2, y: 0.3, found: false },
    { id: 2, name: '黑豆', imagePath: 'cat2', x: 0.5, y: 0.6, found: false },
    { id: 3, name: '橘子', imagePath: 'cat3', x: 0.8, y: 0.2, found: false },
    { id: 4, name: '雪球', imagePath: 'cat4', x: 0.3, y: 0.7, found: false },
    { id: 5, name: '灰灰', imagePath: 'cat5', x: 0.7, y: 0.5, found: false },
    { id: 6, name: '奶油', imagePath: 'cat6', x: 0.1, y: 0.8, found: false },
    { id: 7, name: '咖啡', imagePath: 'cat7', x: 0.9, y: 0.4, found: false },
    { id: 8, name: '豆豆', imagePath: 'cat8', x: 0.4, y: 0.1, found: false },
    { id: 9, name: '斑斑', imagePath: 'cat9', x: 0.6, y: 0.9, found: false },
    { id: 10, name: '毛毛', imagePath: 'cat10', x: 0.2, y: 0.5, found: false },
];