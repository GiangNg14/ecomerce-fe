import { useState, createContext, useEffect, useMemo } from 'react';
import { getProduct } from '@apis/productService';

export const OurShopContext = createContext();

export const OurShopProvider = ({ children }) => {
  const sortOptions = [
    { label: 'Sắp xếp mặc định', value: '0' },
    { label: 'Sắp xếp theo mới nhất', value: '3' },
    { label: 'Sắp xếp theo giá: thấp đến cao', value: '4' },
    { label: 'Sắp xếp theo giá: cao đến thấp', value: '5' },
  ];
  const showOptions = [
    { label: '8', value: '8' },
    { label: '12', value: '12' },
    { label: 'Tất cả', value: 'all' },
  ];

  const [sortId, setSortId] = useState('0');
  const [showId, setShowId] = useState('8');
  const [isShowGrid, setIsShowGrid] = useState(true);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadMore, setIsLoadMore] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // tiện ích
  const parseLimit = (val) => (val === 'all' ? undefined : Number(val || 8));
  const mergeUnique = (oldArr, newArr) => {
    const map = new Map(oldArr.map(p => [(p._id || p.id), p]));
    newArr.forEach(p => map.set((p._id || p.id), p));
    return Array.from(map.values());
  };
  const stripDeleted = (arr) => arr.filter(p => !p.deletedAt);

  // Load more
  const handleLoadMore = async () => {
    try {
      setIsLoadMore(true);
      const query = { sortType: sortId, page: page + 1, limit: parseLimit(showId) };
      const res = await getProduct(query);
      const incoming = stripDeleted(res.data || res.items || []);
      setProducts(prev => mergeUnique(prev, incoming));
      setPage(Number(res.page || query.page));

      // Cập nhật tổng số sản phẩm chưa bị xóa
      setTotal(prevTotal => Math.max(prevTotal, res.pagination?.totalItemsFiltered ?? (prevTotal + incoming.length)));
    } catch (e) {
      // log nếu cần
    } finally {
      setIsLoadMore(false);
    }
  };

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      try {
        const query = { sortType: sortId, page: 1, limit: parseLimit(showId) };
        const res = await getProduct(query);
        
        const cleaned = stripDeleted(res.data || []);
        setProducts(cleaned); // Lần đầu tiên tải sản phẩm
        setPage(1);

        // Cập nhật tổng số sản phẩm chưa bị xóa
        const apiTotal =
          res.pagination?.totalItemsFiltered ??
          res.pagination?.totalItems ??
          res.total ??
          cleaned.length;
        setTotal(apiTotal); // Cập nhật total
      } catch (e) {
        // log nếu cần
      } finally {
        setIsLoading(false);
      }
    })();
  }, [sortId, showId]);

  const values = useMemo(() => ({
    sortOptions,
    showOptions,
    setSortId,
    setShowId,
    setIsShowGrid,
    products,
    isShowGrid,
    isLoading,
    handleLoadMore,
    total,
    isLoadMore,
  }), [sortOptions, showOptions, products, isShowGrid, isLoading, total, isLoadMore]);

  return <OurShopContext.Provider value={values}>{children}</OurShopContext.Provider>;
};
