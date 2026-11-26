import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import ErrorToast from "@/lib/toast/error-toast";
import { DEMO_READ_ONLY_CODE, DEMO_READ_ONLY_MESSAGE } from "@/lib/demo";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: "/api",
  credentials: "include",
});

const baseQuery: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  const data = result.error?.data as { code?: string } | undefined;
  if (result.error?.status === 403 && data?.code === DEMO_READ_ONLY_CODE) {
    ErrorToast(DEMO_READ_ONLY_MESSAGE);
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery,

  tagTypes: [
    "HERO_SLIDE",
    "Category",
    "SizeChart",
    "Attribute",
    "Color",
    "Product",
    "Carrier",
    "ORDER_ITEM",
    "ORDER",
    "PAYMENT",
    "SHIPMENT",
    "ADDRESS",
    "USER",
    "Favorite",
    "COLLECTION",
    "Review",
    "AdminReview",
    "ReviewEligibility",
    "Coupon",
    "LOOK",
  ],
  endpoints: () => ({}),
});
