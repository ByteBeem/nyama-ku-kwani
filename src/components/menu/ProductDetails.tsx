"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

import { useCart } from "@/context/CartContext";
import {
  api,
  getProductImageUrl,
  mapApiProduct,
} from "@/lib/api";
import type { MenuOptions, ProductReview, ProductReviews } from "@/lib/api";
import type { MenuAddon, Product } from "@/types";

function RatingStars({
  rating,
  size = 16,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <span
      role="img"
      aria-label={`${rating} out of 5 stars`}
      className="inline-flex items-center gap-1"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          size={size}
          aria-hidden="true"
          className={
            index < Math.round(rating)
              ? "fill-[#E32932] text-[#E32932]"
              : "text-white/20"
          }
        />
      ))}
    </span>
  );
}

function formatReviewDate(value: string) {
  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function ProductDetails({
  productId,
}: {
  productId: string;
}) {
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [productError, setProductError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<ProductReviews | null>(null);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);
  const [menuOptions, setMenuOptions] = useState<MenuOptions | null>(null);
  const [loadingMenuOptions, setLoadingMenuOptions] = useState(true);
  const [menuOptionsError, setMenuOptionsError] = useState<string | null>(null);
  const [selectedSideIds, setSelectedSideIds] = useState<string[]>([]);
  const [selectedColdDrinkId, setSelectedColdDrinkId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const loadReviews = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        setReviewsError(null);
        const response = await api.productReviews(productId);
        if (isActive()) setReviews(response);
      } catch (error) {
        console.error("Failed to load product reviews:", error);
        if (isActive()) {
          setReviewsError(
            error instanceof Error ? error.message : "Unable to load reviews."
          );
        }
      } finally {
        if (isActive()) setLoadingReviews(false);
      }
    },
    [productId]
  );

  const loadMenuOptions = useCallback(
    async (isActive: () => boolean = () => true) => {
      try {
        setMenuOptionsError(null);
        const response = await api.menuOptions();
        if (isActive()) {
          setMenuOptions(response);
          setSelectedSideIds(response.sides.map((side) => side.id));
        }
      } catch (error) {
        console.error("Failed to load menu options:", error);
        if (isActive()) {
          setMenuOptionsError(
            error instanceof Error
              ? error.message
              : "Unable to load sides and cold drinks."
          );
        }
      } finally {
        if (isActive()) setLoadingMenuOptions(false);
      }
    },
    []
  );

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoadingProduct(true);
        setProductError(null);
        const response = await api.product(productId);
        if (active) setProduct(mapApiProduct(response));
      } catch (error) {
        console.error("Failed to load product:", error);
        if (active) {
          setProductError(
            error instanceof Error ? error.message : "Unable to load this dish."
          );
        }
      } finally {
        if (active) setLoadingProduct(false);
      }
    }

    loadProduct();
    void loadReviews(() => active);
    void loadMenuOptions(() => active);

    return () => {
      active = false;
    };
  }, [loadMenuOptions, loadReviews, productId]);

  async function handleReviewSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittingReview(true);
    setSubmitError(null);
    setSubmitted(false);

    try {
      await api.createProductReview(productId, {
        reviewer_name: reviewName.trim() || "Guest",
        rating,
        comment: reviewComment.trim() || undefined,
      });
      setReviewComment("");
      setSubmitted(true);
      await loadReviews();
    } catch (error) {
      console.error("Failed to submit product review:", error);
      setSubmitError(
        error instanceof Error ? error.message : "Unable to submit your rating."
      );
    } finally {
      setSubmittingReview(false);
    }
  }

  function addProductToCart() {
    if (
      !product ||
      !menuOptions ||
      selectedSideIds.length < menuOptions.minimum_sides
    ) {
      return;
    }

    const selectedSideOptions: MenuAddon[] = menuOptions.sides
      .filter((side) => selectedSideIds.includes(side.id))
      .map((side) => ({ ...side, price: side.price ?? 0 }));
    const selectedColdDrink = menuOptions.cold_drinks.find(
      (drink) => drink.id === selectedColdDrinkId
    );
    const coldDrinkOption: MenuAddon | null = selectedColdDrink
      ? { ...selectedColdDrink, price: selectedColdDrink.price ?? 0 }
      : null;

    for (let item = 0; item < quantity; item += 1) {
      addToCart(product, {
        selectedSides: selectedSideOptions,
        coldDrink: coldDrinkOption,
      });
    }
  }

  if (loadingProduct) {
    return (
      <section className="min-h-[65vh] bg-[#0A0A0A]">
        <div className="container-main flex min-h-[65vh] flex-col items-center justify-center gap-4">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-[#E32932]" />
          <p className="text-sm text-gray-400">Loading dish details...</p>
        </div>
      </section>
    );
  }

  if (productError || !product) {
    return (
      <section className="min-h-[65vh] bg-[#0A0A0A] py-20">
        <div className="container-main rounded-2xl border border-white/10 bg-[#151515] px-6 py-16 text-center">
          <h1 className="text-2xl font-black">Dish unavailable</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-400">
            {productError || "We couldn't find this dish. It may have been removed from the menu."}
          </p>
          <Link
            href="/menu"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 text-sm font-bold transition hover:bg-[#B91924]"
          >
            <ArrowLeft size={17} />
            Back to menu
          </Link>
        </div>
      </section>
    );
  }

  const reviewList = reviews?.reviews ?? [];
  const histogram = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviewList.filter((review) => review.rating === stars).length,
  }));
  const reviewTotal = reviews?.total_reviews ?? 0;
  const selectedDrink = menuOptions?.cold_drinks.find(
    (drink) => drink.id === selectedColdDrinkId
  );
  const pricePerPlate = product.price + (selectedDrink?.price ?? 0);

  function toggleSide(sideId: string, checked: boolean) {
    if (!menuOptions) return;

    setSelectedSideIds((current) => {
      if (checked) {
        return current.includes(sideId) ? current : [...current, sideId];
      }
      if (current.length <= menuOptions.minimum_sides) return current;
      return current.filter((id) => id !== sideId);
    });
  }

  return (
    <section className="min-h-screen bg-[#0A0A0A] pb-20">
      <div className="border-b border-white/10 bg-[#111111]">
        <div className="container-main py-7 sm:py-9">
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to menu
          </Link>
          <p className="section-label mt-7">{product.category.replaceAll("-", " ")}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
            {product.name}
          </h1>
          <button
            type="button"
            onClick={() => document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth" })}
            className="mt-4 inline-flex items-center gap-2 text-sm text-gray-300 transition hover:text-[#E32932]"
            aria-label={`Read ${reviewTotal} customer ratings`}
          >
            {reviewTotal > 0 ? (
              <>
                <RatingStars rating={reviews?.average_rating ?? 0} size={15} />
                <span className="font-bold text-white">
                  {(reviews?.average_rating ?? 0).toFixed(1)}
                </span>
                <span>
                  ({reviewTotal} {reviewTotal === 1 ? "rating" : "ratings"})
                </span>
              </>
            ) : (
              <span>Be the first to rate this dish</span>
            )}
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="container-main pt-8 sm:pt-12">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#101010] sm:min-h-[420px]">
            <img
              src={getProductImageUrl(product.image)}
              alt={product.name}
              className="block max-h-[520px] w-full object-contain"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/10" />
            {product.popular && (
              <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-[#E32932] px-4 py-2 text-xs font-bold uppercase tracking-wide">
                <Flame size={14} />
                Customer favourite
              </span>
            )}
          </div>

          <div className="flex flex-col justify-center">
            <p className="section-label">Made fresh for you</p>
            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
              {product.name}
            </h2>
            <p className="mt-5 text-base leading-7 text-gray-400">
              {product.description}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-white/10 py-5">
              <span className="text-sm text-gray-400">Menu price</span>
              <span className="text-3xl font-black text-[#E32932]">
                R{product.price.toFixed(2)}
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3 text-sm">
              
              <span className={product.available ? "text-gray-300" : "text-gray-500"}>
                {product.available ? "Available to order" : "Currently unavailable"}
              </span>
            </div>

            <section className="mt-7 rounded-xl border border-white/10 bg-[#151515] p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-extrabold">Choose your sides</h3>
                  <p className="mt-1 text-xs leading-5 text-gray-400">
                    Choose at least 2. Sides are included with your plate.
                  </p>
                </div>
                
              </div>

              {loadingMenuOptions ? (
                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {Array.from({ length: 3 }, (_, index) => (
                    <div
                      key={index}
                      className="h-12 animate-pulse rounded-lg bg-white/5"
                    />
                  ))}
                </div>
              ) : menuOptionsError ? (
                <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-sm text-gray-300">
                    Sides and drinks are temporarily unavailable.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadingMenuOptions(true);
                      void loadMenuOptions();
                    }}
                    className="mt-2 text-sm font-bold text-[#E32932] hover:text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : menuOptions ? (
                <>
                  <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {menuOptions.sides.map((side) => {
                      const checked = selectedSideIds.includes(side.id);
                      const minimumReached =
                        selectedSideIds.length <= menuOptions.minimum_sides;

                      return (
                        <label
                          key={side.id}
                          className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-3 py-3 text-sm font-semibold transition ${
                            checked
                              ? "border-[#E32932]/60 bg-[#E32932]/10 text-white"
                              : "border-white/10 bg-[#0D0D0D] text-gray-300 hover:border-white/25"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={checked && minimumReached}
                            onChange={(event) =>
                              toggleSide(side.id, event.target.checked)
                            }
                            className="h-4 w-4 accent-[#E32932]"
                          />
                          {side.name}
                        </label>
                      );
                    })}
                  </div>
                  {selectedSideIds.length < menuOptions.minimum_sides && (
                    <p className="mt-3 text-xs font-semibold text-amber-300">
                      Select at least {menuOptions.minimum_sides} sides to continue.
                    </p>
                  )}

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <label
                      htmlFor="cold-drink"
                      className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold"
                    >
                      Add a cold drink
                      <span className="font-normal text-gray-500">
                        Optional · one per plate
                      </span>
                    </label>
                    <select
                      id="cold-drink"
                      value={selectedColdDrinkId}
                      onChange={(event) =>
                        setSelectedColdDrinkId(event.target.value)
                      }
                      className="mt-3 w-full rounded-lg border border-white/10 bg-[#0D0D0D] px-4 py-3 text-sm text-white outline-none transition focus:border-[#E32932]"
                    >
                      <option value="">No cold drink</option>
                      {menuOptions.cold_drinks.map((drink) => (
                        <option key={drink.id} value={drink.id}>
                          {drink.name} · R{(drink.price ?? 0).toFixed(2)}
                        </option>
                      ))}
                    </select>
                    <p className="mt-2 text-xs text-gray-500">
                      Drink prices are per plate and are added to the total.
                    </p>
                  </div>
                </>
              ) : null}
            </section>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <div className="flex h-12 items-center justify-between rounded-lg border border-white/10 bg-[#151515] sm:w-36">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  className="flex h-full w-12 items-center justify-center text-gray-300 transition hover:text-white"
                  aria-label="Decrease quantity"
                >
                  <Minus size={17} />
                </button>
                <span className="font-bold tabular-nums" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => current + 1)}
                  className="flex h-full w-12 items-center justify-center text-gray-300 transition hover:text-white"
                  aria-label="Increase quantity"
                >
                  <Plus size={17} />
                </button>
              </div>
              <button
                type="button"
                onClick={addProductToCart}
                disabled={
                  !product.available ||
                  loadingMenuOptions ||
                  Boolean(menuOptionsError) ||
                  !menuOptions ||
                  selectedSideIds.length < (menuOptions?.minimum_sides ?? 0)
                }
                className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 font-bold transition hover:bg-[#B91924] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={18} />
                Add to order · R{(pricePerPlate * quantity).toFixed(2)}
              </button>
            </div>
            <p className="mt-3 text-xs leading-5 text-gray-500">
              Freshly prepared and packed with care when you place your order.
            </p>
          </div>
        </div>

        <section id="reviews" className="scroll-mt-28 pt-16 sm:pt-24">
          <div className="mb-8">
            <p className="section-label">Your experience matters</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">
              Ratings &amp; reviews
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-gray-400">
              Tried this dish? Share your rating and help others choose their next favourite.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <div className="rounded-2xl border border-white/10 bg-[#151515] p-5 sm:p-7">
              <h3 className="text-lg font-extrabold">Customer rating</h3>
              {loadingReviews ? (
                <div className="mt-6 h-24 animate-pulse rounded-lg bg-white/5" />
              ) : reviewsError ? (
                <div className="mt-5 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
                  <p className="text-sm text-gray-300">Ratings could not be loaded.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadingReviews(true);
                      void loadReviews();
                    }}
                    className="mt-3 text-sm font-bold text-[#E32932] hover:text-white"
                  >
                    Try again
                  </button>
                </div>
              ) : (
                <>
                  <div className="mt-5 flex items-center gap-4">
                    <span className="text-5xl font-black">
                      {(reviews?.average_rating ?? 0).toFixed(1)}
                    </span>
                    <div>
                      <RatingStars rating={reviews?.average_rating ?? 0} size={18} />
                      <p className="mt-2 text-xs text-gray-400">
                        {reviewTotal} {reviewTotal === 1 ? "rating" : "ratings"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    {histogram.map(({ stars, count }) => (
                      <div key={stars} className="flex items-center gap-3 text-xs">
                        <span className="w-8 shrink-0 text-gray-400">{stars} star</span>
                        <div
                          className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"
                          aria-label={`${stars} star rating count`}
                        >
                          <div
                            className="h-full rounded-full bg-[#E32932]"
                            style={{
                              width: `${reviewTotal ? (count / reviewTotal) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <span className="w-5 text-right text-gray-500">{count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#151515] p-5 sm:p-7">
              <h3 className="text-lg font-extrabold">Leave a rating</h3>
              <p className="mt-2 text-sm text-gray-400">
                Select a star rating. A written review is optional.
              </p>
              <form onSubmit={handleReviewSubmit} className="mt-5">
                <fieldset>
                  <legend className="text-sm font-semibold text-gray-300">
                    Your rating
                  </legend>
                  <div
                    className="mt-2 flex items-center gap-1"
                    onMouseLeave={() => setHoverRating(0)}
                  >
                    {Array.from({ length: 5 }, (_, index) => {
                      const value = index + 1;
                      const isActive = value <= (hoverRating || rating);

                      return (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          onMouseEnter={() => setHoverRating(value)}
                          aria-label={`${value} star${value === 1 ? "" : "s"}`}
                          aria-pressed={rating === value}
                          className="rounded p-1 transition hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E32932]"
                        >
                          <Star
                            size={28}
                            aria-hidden="true"
                            className={
                              isActive
                                ? "fill-[#E32932] text-[#E32932]"
                                : "text-white/25"
                            }
                          />
                        </button>
                      );
                    })}
                    <span className="ml-2 text-sm text-gray-400">
                      {rating} / 5
                    </span>
                  </div>
                </fieldset>

                <label className="mt-5 block text-sm font-semibold text-gray-300">
                  Your name <span className="font-normal text-gray-500">(optional)</span>
                  <input
                    type="text"
                    value={reviewName}
                    onChange={(event) => setReviewName(event.target.value)}
                    maxLength={80}
                    placeholder="Guest"
                    className="mt-2 w-full rounded-lg border border-white/10 bg-[#0D0D0D] px-4 py-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:border-[#E32932]"
                  />
                </label>

                <label className="mt-4 block text-sm font-semibold text-gray-300">
                  Your review <span className="font-normal text-gray-500">(optional)</span>
                  <textarea
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    maxLength={1000}
                    rows={4}
                    placeholder="What did you enjoy about this dish?"
                    className="mt-2 w-full resize-y rounded-lg border border-white/10 bg-[#0D0D0D] px-4 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-gray-600 focus:border-[#E32932]"
                  />
                  <span className="mt-1 block text-right text-xs font-normal text-gray-500">
                    {reviewComment.length}/1000
                  </span>
                </label>

                {submitError && (
                  <p role="alert" className="mt-3 text-sm text-red-400">
                    {submitError}
                  </p>
                )}
                {submitted && (
                  <p role="status" className="mt-3 text-sm text-emerald-400">
                    Thanks for sharing your rating.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingReview || loadingReviews || Boolean(reviewsError)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#E32932] px-5 py-3 font-bold transition hover:bg-[#B91924] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {submittingReview ? "Submitting..." : "Submit rating"}
                  {!submittingReview && <ArrowRight size={17} />}
                </button>
              </form>
            </div>
          </div>

          <div className="mt-10">
            <div className="mb-5 flex items-center justify-between gap-4">
              <h3 className="text-xl font-extrabold">Recent reviews</h3>
              <span className="text-sm text-gray-500">{reviewTotal} total</span>
            </div>
            {loadingReviews ? (
              <div className="h-28 animate-pulse rounded-xl bg-white/5" />
            ) : reviewsError ? (
              <p className="rounded-xl border border-white/10 bg-[#151515] p-6 text-sm text-gray-400">
                Reviews are temporarily unavailable.
              </p>
            ) : reviewList.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2">
                {reviewList.map((review: ProductReview) => (
                  <article
                    key={review.id}
                    className="rounded-xl border border-white/10 bg-[#151515] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-bold">{review.reviewer_name}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {formatReviewDate(review.created_at)}
                        </p>
                      </div>
                      <RatingStars rating={review.rating} size={14} />
                    </div>
                    {review.comment && (
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-gray-300">
                        {review.comment}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/15 bg-[#111111] px-6 py-10 text-center">
                <Star size={24} className="mx-auto text-[#E32932]" />
                <p className="mt-3 font-bold">No ratings yet</p>
                <p className="mt-2 text-sm text-gray-400">
                  Be the first to tell us what you think.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
