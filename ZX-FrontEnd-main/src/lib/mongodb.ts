// MongoDB는 더 이상 사용하지 않음 - 백엔드 API 사용
// 이 파일은 호환성을 위해 유지

export const MongoClient = null;
export const ServerApiVersion = { v1: '1' };
export const ObjectId = class {
  static isValid(_id: string) {
    return true;
  }
  constructor(public id?: string) {}
  toString() {
    return this.id || '';
  }
};

export const clientPromise = Promise.resolve(null);

export async function collection(_collectionName: string) {
  console.warn('MongoDB collection은 더 이상 사용되지 않습니다. 백엔드 API를 사용하세요.');
  return null;
}
