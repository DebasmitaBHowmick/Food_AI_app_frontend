import { useState } from "react";
import { toast } from "sonner";

function useFetch<T, A extends unknown[]>(
  cb: (...args: A) => Promise<T>
) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fn = async (p0: FormData, ...args: A) => {
    setLoading(true);
    setError(null);

    try {
      const result = await cb(...args);
      setData(result);
      return result;
    } catch (err) {
      const e = err instanceof Error
        ? err
        : new Error("Something went wrong");

      setError(e);
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  return {data, loading, error, setData, fn,};
}

export default useFetch;
