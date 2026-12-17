/**
 * API models generated from WebSIMAPI OpenAPI 1.0.
 * Source: http://14.225.206.223:82/swagger/v1/swagger.json
 * Regenerate when the backend Swagger contract changes.
 */

export type AmDuongTuongPhoiModel = {
    "amDuongTuongPhoi"?: string[] | null;
    "soAmAmount"?: number;
    "soDuongAmount"?: number;
    "vanSo"?: string | null;
    "menhAmDuong"?: string | null;
    "point"?: number;
  };

export type AppSysConfigModel = {
    "id"?: number | null;
    "installment_DailyInterestRate"?: number;
    "installment_MinimumPaymentRate"?: number;
    "auction_WaitingTime"?: number;
    "auction_Deposit"?: number;
    "askSim_AskingTime"?: number;
    "askSim_SimNumber"?: number;
    "eSim_SimPrice"?: number;
    "isPublish"?: boolean;
  };

export type ApprovedStatus = 1 | 2 | 3;

export type AuctionUserBiddingModel = {
    "id"?: number | null;
    "auctionId"?: number;
    "userId"?: string;
    "userName"?: string | null;
    "price"?: number;
  };

export type AuctionViewModel = {
    "id"?: number;
    "name"?: string | null;
    "startTime"?: string;
    "endTime"?: string;
    "simId"?: number;
    "simNumber"?: string | null;
    "network"?: string | null;
    "bidderNum"?: number;
    "auctionPrice"?: number;
    "note"?: string | null;
    "biddingWin"?: AuctionUserBiddingModel;
  };

export type AuctionViewModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: AuctionViewModel[] | null;
  };

export type BankModels = {
    "id"?: number | null;
    "name": string;
    "branch": string;
    "owner": string;
    "number": string;
    "description"?: string | null;
  };

export type BlockUserRequestModel = {
    "userID"?: string;
    "blockedUserID"?: string;
  };

export type CashActionType = 1 | 2 | 3 | 4 | 5;

export type CashBookModel = {
    "id"?: number | null;
    "userId"?: string;
    "cashActionType"?: CashActionType;
    "onApp"?: boolean;
    "receivables"?: number;
    "liabilities"?: number;
    "description"?: string | null;
    "note"?: string | null;
    "approvedStatus"?: ApprovedStatus;
    "approvedBy"?: string | null;
    "approvedTime"?: string | null;
    "createBy"?: string | null;
    "createTime"?: string | null;
  };

export type ChangePasswordRequest = {
    "id"?: string | null;
    "current_user_pass": string;
    "new_user_pass": string;
    "confirm_user_pass": string;
  };

export type CollaboratorsGroupApprovedRequestModels = {
    "requestIds"?: number[] | null;
    "isApproved"?: boolean;
  };

export type CollaboratorsGroupEditModels = {
    "id"?: number;
    "code"?: string | null;
    "name": string;
    "description"?: string | null;
    "isApp"?: boolean;
    "isForAgent"?: boolean;
    "ownerId"?: string;
    "discount"?: DiscountModel[] | null;
  };

export type CollaboratorsGroupJoinRequestModels = {
    "code"?: string | null;
    "userId"?: string;
  };

export type CollaboratorsGroupMemberModel = {
    "requesId"?: number;
    "memberId"?: string;
    "memberName"?: string | null;
    "memberPhoneNumber"?: string | null;
    "memberGroup"?: string | null;
  };

export type CollaboratorsGroupMemberModelResponseDataPagingModel = {
    "code"?: string | null;
    "message"?: string | null;
    "pager"?: Pager;
    "data"?: CollaboratorsGroupMemberModel[] | null;
  };

export type CollaboratorsGroupViewModels = {
    "id"?: number;
    "code"?: string | null;
    "name"?: string | null;
    "owner"?: string | null;
    "description"?: string | null;
    "discount"?: DiscountModel[] | null;
  };

export type CollaboratorsGroupViewModelsResponseDataPagingModel = {
    "code"?: string | null;
    "message"?: string | null;
    "pager"?: Pager;
    "data"?: CollaboratorsGroupViewModels[] | null;
  };

export type CommentCountViewModel = {
    "totalComment"?: number;
    "postID"?: number;
  };

export type CommentCountViewModelResponseDataModel = {
    "code"?: string | null;
    "message"?: string | null;
    "data"?: CommentCountViewModel;
  };

export type CountryModels = {
    "id"?: number | null;
    "name"?: string | null;
    "note"?: string | null;
  };

export type CreateSimOrderRequest = {
    "simInOrders": SimSelectionRequest[];
    "name"?: string | null;
    "phoneNum": string;
    "address": string;
    "note"?: string | null;
    "paymentType"?: PaymentType;
  };

export type DiscountModel = {
    "id"?: number | null;
    "priceFrom"?: number;
    "priceTo"?: number;
    "discountPer"?: number;
    "description"?: string | null;
  };

export type FlashSaleModel = {
    "id"?: number | null;
    "name": string;
    "startTime": string;
    "endTime": string;
    "description"?: string | null;
    "simFlashSaleInfos"?: SIMOnFlashSaleModel[] | null;
  };

export type GetAvailablePersonalizedPackages_DATA_ITEM = {
    "id"?: number;
    "name"?: string | null;
    "price"?: string | null;
    "summary"?: string | null;
    "base_product_code"?: string | null;
    "chu_ky"?: string | null;
  };

export type GetCashBookOnApp = {
    "cashActionType"?: CashActionType;
    "userId"?: string;
  };

export type GetCommentRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "postID"?: number;
  };

export type GetImageRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "postID"?: number;
  };

export type GetLikeRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "postID"?: number;
  };

export type GetPagingRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
  };

export type GetPostRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "userId"?: string;
  };

export type InstallmentSimConfigModel = {
    "installment_DailyInterestRate"?: number;
    "installment_MinimumPaymentRate"?: number;
  };

export type InstallmentSimViewModel = {
    "simNumber"?: string | null;
    "orderId"?: number;
    "orderPrice"?: number;
    "userBuy"?: string | null;
    "installmentPeriod"?: number;
    "dateOfPayment"?: number;
    "installmentEndDate"?: string;
    "downPayment"?: number;
    "installmentPayment"?: number;
    "monthlyInstallmentPayment"?: number;
    "interestRate"?: number;
    "note"?: string | null;
    "approvedStatus"?: string | null;
  };

export type Int32ResponseDataModel = {
    "code"?: string | null;
    "message"?: string | null;
    "data"?: number;
  };

export type ItemInCart = {
    "id"?: number;
    "name"?: string | null;
    "type"?: SIMProductType;
    "price"?: number;
    "qty"?: number;
    "esim"?: boolean;
  };

export type LoginRequest = {
    "username": string;
    "password": string;
    "rememberMe"?: boolean;
  };

export type MenhChuInfoModel = {
    "namSinh"?: number;
    "canChi"?: string | null;
    "conGiap"?: string | null;
    "cungSinh1"?: string | null;
    "cungSinh2"?: string | null;
    "nguHanh"?: string | null;
    "cungPhi1"?: string | null;
    "cungPhi2"?: string | null;
  };

export type NguHanhSimModel = {
    "numberOfSim"?: string[] | null;
    "nguHanhOfnumber"?: string[] | null;
    "nguHanhSinhKhac"?: string[] | null;
    "simSinhKhac"?: string | null;
    "nguHanhSim"?: string | null;
    "point"?: number;
  };

export type NotificationModel = {
    "id"?: number | null;
    "title"?: string | null;
    "content"?: string | null;
    "imageUrl"?: string | null;
    "collaboratorsGroupId"?: number | null;
    "isRead"?: boolean | null;
  };

export type NotificationModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: NotificationModel[] | null;
  };

export type OrderSIMDataOnHomeModel = {
    "simIds"?: string | null;
    "productTypeId"?: number;
    "priceOrder"?: number;
    "userBuyId"?: string | null;
    "cusName"?: string | null;
    "cusPhone"?: string | null;
    "cusAddress"?: string | null;
    "cusProvince"?: string | null;
    "amount"?: number;
    "buyEsim"?: boolean;
    "cusNote"?: string | null;
    "paymentMethod"?: number;
  };

export type OrderSimInCart = {
    "itemInCarts"?: ItemInCart[] | null;
    "cusName"?: string | null;
    "cusPhone"?: string | null;
    "cusAddress"?: string | null;
    "cusProvince"?: string | null;
    "cusNote"?: string | null;
    "paymentMethod"?: number;
  };

export type OwnerOfSimViewModel = {
    "simId"?: number;
    "simNumber"?: string | null;
    "retailPrice"?: number;
    "agentPrice"?: number;
    "network"?: string | null;
    "simType"?: string | null;
    "productType"?: string | null;
    "simUpdatedAt"?: string;
    "ownerId"?: string | null;
    "ownerName"?: string | null;
    "ownerPhoneNumber"?: string | null;
    "ownerAddress"?: string | null;
    "ownerCreatedUtc"?: string | null;
  };

export type Pager = {
    "key"?: PagingRequestBase;
    "currentPage"?: number;
    "totalRecords"?: number;
    "pageSize"?: number;
    "totalPages"?: number;
    "startPage"?: number;
    "endPage"?: number;
  };

export type PagingRequestBase = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
  };

export type PaymentType = 0 | 1 | 2 | 3;

export type PostCmtCreateRequestModel = {
    "userID"?: string;
    "postID"?: number;
    "content"?: string | null;
    "parentCommentID"?: number | null;
  };

export type PostCommentViewModel = {
    "id"?: number;
    "parentCommentID"?: number | null;
    "postID"?: number;
    "userID"?: string;
    "fullName"?: string | null;
    "avatarURL"?: string | null;
    "content"?: string | null;
    "createDate"?: string;
    "updateDate"?: string;
  };

export type PostCommentViewModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: PostCommentViewModel[] | null;
  };

export type PostCreateRequestModel = {
    "userID"?: string;
    "content"?: string | null;
    "imageUrls"?: PostImageRequestModel[] | null;
  };

export type PostImageRequestModel = {
    "imageUrl"?: string | null;
    "description"?: string | null;
  };

export type PostImageViewModel = {
    "id"?: number;
    "postId"?: number;
    "imageUrl"?: string | null;
    "totalLike"?: number;
    "imageDescription"?: string | null;
  };

export type PostImageViewModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: PostImageViewModel[] | null;
  };

export type PostLikeRequestModel = {
    "userID"?: string;
    "postID"?: number;
  };

export type PostLikeViewModel = {
    "id"?: number;
    "postID"?: number;
    "userID"?: string;
    "fullName"?: string | null;
    "avatarURL"?: string | null;
    "createDate"?: string;
    "updateDate"?: string;
  };

export type PostLikeViewModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: PostLikeViewModel[] | null;
  };

export type PostViewModel = {
    "id"?: number;
    "userID"?: string;
    "fullName"?: string | null;
    "avatarURL"?: string | null;
    "content"?: string | null;
    "viewCount"?: number;
    "createTime"?: string;
    "updateDate"?: string;
  };

export type PostViewModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: PostViewModel[] | null;
  };

export type ProductTypeModel = {
    "id"?: number | null;
    "name": string;
    "countryId"?: number | null;
    "defaulPrice"?: number;
    "summary"?: string | null;
    "description"?: string | null;
    "isSimData"?: boolean;
    "isTouristSim"?: boolean;
    "createBy"?: string | null;
  };

export type ProductTypeOfSimData = {
    "id"?: number;
    "name"?: string | null;
    "price"?: number;
    "summary"?: string | null;
    "description"?: string | null;
    "isSimData"?: boolean;
    "isTouristSim"?: boolean;
    "countryId"?: number | null;
    "amount"?: number;
  };

export type QuanNiemDanGianModel = {
    "soNut"?: string | null;
    "soDepInSim"?: string | null;
    "point"?: number;
  };

export type QueBatQuaiModel = {
    "queChu"?: QueKinhDichModel;
    "queHo"?: QueKinhDichModel;
    "point"?: number;
  };

export type QueKinhDichModel = {
    "queSo"?: number;
    "queName"?: string | null;
    "tuongQue"?: string | null;
    "loiKinh"?: string | null;
    "dichAm"?: string | null;
    "dichNghia"?: string | null;
    "giaiNghia"?: string | null;
    "loaiQue"?: string | null;
    "totChoViec"?: string | null;
  };

export type ReadNotification = {
    "ids"?: number[] | null;
    "userId"?: string;
  };

export type RefreshRequest = {
    "refreshToken"?: string | null;
  };

export type ReportPostRequestModel = {
    "userID"?: string;
    "postID"?: number;
    "reason"?: string | null;
  };

export type SIMNetworkViewModel = {
    "id"?: number;
    "networkName": string;
    "networkImgUrl"?: string | null;
    "htmlId": string;
    "prefixNumber"?: string | null;
    "description"?: string | null;
  };

export type SIMOnFlashSaleModel = {
    "flashSaleId"?: number;
    "simId"?: number;
    "networkId"?: number;
    "simNumber"?: string | null;
    "simPrice"?: number;
    "discount"?: number;
    "salePrice"?: number;
  };

export type SIMOrderViewAPIModel = {
    "id"?: number;
    "priceOrder"?: number;
    "priceOfSim"?: number;
    "discount"?: number;
    "name"?: string | null;
    "phoneNum"?: string | null;
    "address"?: string | null;
    "payOrderType"?: string | null;
    "createTime"?: string | null;
    "status"?: string | null;
    "installmentPeriod"?: number;
    "dateOfPayment"?: number;
    "installmentEndDate"?: string;
    "downPayment"?: number | null;
    "installmentPayment"?: number | null;
    "monthlyInstallmentPayment"?: number | null;
    "interestRate"?: number | null;
    "simInfos"?: SimInfoInOrderAPIViewModel[] | null;
  };

export type SIMOrderViewAPIModelResponseDataViewModel = {
    "pager"?: Pager;
    "data"?: SIMOrderViewAPIModel[] | null;
  };

export type SIMProductType = 0 | 1 | 2;

export type SIMViewOnApp = {
    "id"?: number;
    "simNetworkId"?: number;
    "phoneNumber"?: string | null;
    "simType"?: string | null;
    "price"?: string | null;
    "priceOnSale"?: string | null;
  };

export type SPContactViewModel = {
    "stt"?: number;
    "id"?: number;
    "name"?: string | null;
    "phoneNumber"?: string | null;
    "account"?: string | null;
    "description"?: string | null;
  };

export type SearchOwnerOfSimRequest = {
    "simNumber": string;
    "userId"?: string | null;
  };

export type MySimsRequest = {
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "userId"?: string | null;
    "simOnAppStatus"?: SimOnAppStatus;
  };

export type SearchSIMDataOnAppRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "productTypeIds"?: number[] | null;
    "sortBy"?: SortBy;
  };

export type SearchSIMOfAgentOnAppRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "userId"?: string | null;
    "simOnAppStatus"?: SimOnAppStatus;
    "sortBy"?: SortBy;
  };

export type SearchSIMRequest = {
    "isPaged"?: boolean;
    "pageIndex"?: number;
    "pageSize"?: number;
    "keyword"?: string | null;
    "networkIds"?: number[] | null;
    "simTypeIds"?: number[] | null;
    "productTypeIds"?: number[] | null;
    "prefixs"?: string[] | null;
    "avoidNums"?: string[] | null;
    "avoidSixNum"?: boolean;
    "sortBy"?: SortBy;
    "priceFrom"?: number;
    "priceTo"?: number;
    "userId"?: string | null;
  };

export type SimInfoInOrderAPIViewModel = {
    "id"?: number;
    "simNumber"?: string | null;
    "simPrice"?: number;
  };

export type SimInfoOfUserModel = {
    "totalPrice"?: number;
    "totalSim"?: number;
  };

export type SimOnAppModel = {
    "id"?: number;
    "simNumber"?: string | null;
    "network"?: string | null;
    "productType"?: string | null;
    "simType"?: string | null;
    "simPrice"?: number | null;
    "simPriceOfAgent"?: number | null;
    "simSeriaNumber"?: string | null;
    "description"?: string | null;
    "updateTime"?: string | null;
    "nextID"?: number;
    "totalCount"?: number;
  };

export type SimOnAppStatus = 0 | 1 | 2 | 3;

export type SimPhongThuyResultModel = {
    "simId"?: number;
    "networkId"?: number;
    "simNumber"?: string | null;
    "price"?: number;
    "point"?: number;
    "nguHanhSim"?: string | null;
    "queKinhDich"?: string | null;
    "yNghiaQue"?: string | null;
    "totalCount"?: number;
  };

export type SimSelectionRequest = {
    "simId"?: number;
    "usingEsim"?: boolean | null;
  };

export type SortBy = 0 | 1 | 2;

export type StringResponseDataModel = {
    "code"?: string | null;
    "message"?: string | null;
    "data"?: string | null;
  };

export type TimSimPhongThuyRequestModel = {
    "pageIndex"?: number;
    "pageSize"?: number;
    "yearOfBirth"?: number;
    "monthOfBirth"?: number;
    "dateOfBirth"?: number;
    "hourOfBirth"?: number;
    "minuteOfBirth"?: number;
    "isMale"?: boolean;
  };

export type TimSimPhongThuyResponseModel = {
    "birthDay"?: string | null;
    "lunarBirthDay"?: string | null;
    "menhchu"?: MenhChuInfoModel;
    "simPhongThuys"?: SimPhongThuyResultModel[] | null;
  };

export type TypeOfSIMViewModel = {
    "id"?: number;
    "name"?: string | null;
    "format": string;
    "description": string;
    "estimatedPrice"?: number;
  };

export type UserInfoAPIModels = {
    "id"?: string;
    "username"?: string | null;
    "firstName"?: string | null;
    "lastName"?: string | null;
    "fullName"?: string | null;
    "email"?: string | null;
    "avatar"?: string | null;
    "address"?: string | null;
    "phoneNumber"?: string | null;
    "role"?: string | null;
    "remark"?: string | null;
    "token"?: string | null;
    "refreshToken"?: string | null;
    "accessTokenExpiresUtc"?: string | null;
    "isStaff"?: boolean;
    "isAgent"?: boolean;
    "agentID"?: number | null;
    "agentName"?: string | null;
    "discount"?: DiscountModel[] | null;
  };

export type UserInfoAPIModelsResponseDataModel = {
    "code"?: string | null;
    "message"?: string | null;
    "data"?: UserInfoAPIModels;
  };

export type UserInfoModels = {
    "id"?: string;
    "username"?: string | null;
    "firstName"?: string | null;
    "lastName"?: string | null;
    "fullName"?: string | null;
    "email"?: string | null;
    "avatar"?: string | null;
    "address"?: string | null;
    "phoneNumber"?: string | null;
    "role"?: string | null;
    "remark"?: string | null;
    "token"?: string | null;
    "isStaff"?: boolean;
    "isAgent"?: boolean;
    "isConsignmentAgent"?: boolean;
  };

export type UserInfoModelsResponseDataModel = {
    "code"?: string | null;
    "message"?: string | null;
    "data"?: UserInfoModels;
  };

export type UserMobileCreateRequest = {
    "fullName": string;
    "username": string;
    "password": string;
    "rePassword": string;
  };

export type UserMobileUpdateRequest = {
    "fullName": string;
    "email"?: string | null;
    "address"?: string | null;
    "avatar"?: string | null;
    "website"?: string | null;
    "remark"?: string | null;
  };

export type XemDiemSimRequestModel = {
    "simNumber"?: string | null;
    "yearOfBirth"?: number;
    "monthOfBirth"?: number;
    "dateOfBirth"?: number;
    "hourOfBirth"?: number;
    "minuteOfBirth"?: number;
    "isMale"?: boolean;
  };

export type XemDiemSimrResponseModel = {
    "birthDay"?: string | null;
    "lunarBirthDay"?: string | null;
    "menhchu"?: MenhChuInfoModel;
    "amDuongTuongPhoi"?: AmDuongTuongPhoiModel;
    "nguHanhSim"?: NguHanhSimModel;
    "queBatQuai"?: QueBatQuaiModel;
    "pointCuuTinhDo"?: number;
    "quanNiemDanGian"?: QuanNiemDanGianModel;
  };

/** Request, query, and successful response body contracts keyed by HTTP method and route. */
export interface ApiEndpointContracts {
  "POST /api/account/authenticate": { request: LoginRequest; query: Record<string, never>; response: UserInfoAPIModelsResponseDataModel };
  "POST /api/account/refresh": { request: RefreshRequest; query: Record<string, never>; response: UserInfoAPIModelsResponseDataModel };
  "POST /api/account/logout": { request: RefreshRequest; query: Record<string, never>; response: undefined };
  "POST /api/account/register": { request: UserMobileCreateRequest; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/account/change-password": { request: ChangePasswordRequest; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/account/update-info": { request: UserMobileUpdateRequest; query: Record<string, never>; response: UserInfoModelsResponseDataModel };
  "POST /api/account/delete-account": { request: undefined; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/account/get-userinfo": { request: undefined; query: Record<string, never>; response: UserInfoAPIModels };
  "POST /api/account/get-spcontact": { request: undefined; query: Record<string, never>; response: SPContactViewModel[] };
  "POST /api/account/get-config": { request: undefined; query: Record<string, never>; response: AppSysConfigModel };
  "POST /api/account/get-bankInfo": { request: undefined; query: Record<string, never>; response: BankModels };
  "POST /api/auction/get-current-auction": { request: undefined; query: Record<string, never>; response: AuctionViewModelResponseDataViewModel };
  "POST /api/auction/get-my-auction": { request: string; query: Record<string, never>; response: AuctionViewModelResponseDataViewModel };
  "POST /api/auction/get-all-auction": { request: GetPagingRequest; query: Record<string, never>; response: AuctionViewModelResponseDataViewModel };
  "POST /api/auction/bidding-auction": { request: AuctionUserBiddingModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/CashBook/get-ki-quy": { request: GetCashBookOnApp; query: Record<string, never>; response: CashBookModel[] };
  "POST /api/CashBook/ki-quy": { request: CashBookModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/CashBook/tien-trong-quy": { request: string; query: Record<string, never>; response: number };
  "POST /api/collaborators/get-my-group": { request: string; query: Record<string, never>; response: CollaboratorsGroupViewModelsResponseDataPagingModel };
  "POST /api/collaborators/get-group-had-join": { request: string; query: Record<string, never>; response: CollaboratorsGroupViewModelsResponseDataPagingModel };
  "POST /api/collaborators/get-member-in-group": { request: number; query: Record<string, never>; response: CollaboratorsGroupMemberModelResponseDataPagingModel };
  "POST /api/collaborators/get-member-request-join": { request: string; query: Record<string, never>; response: CollaboratorsGroupMemberModelResponseDataPagingModel };
  "POST /api/collaborators/get-group-by-id": { request: number; query: Record<string, never>; response: CollaboratorsGroupEditModels };
  "POST /api/collaborators/create-group": { request: CollaboratorsGroupEditModels; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/collaborators/edit-group": { request: CollaboratorsGroupEditModels; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/collaborators/request-join-group": { request: CollaboratorsGroupJoinRequestModels; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/collaborators/approved-request-join-group": { request: CollaboratorsGroupApprovedRequestModels; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/tra-gop/get-installment-config": { request: undefined; query: Record<string, never>; response: InstallmentSimConfigModel };
  "POST /api/tra-gop/ds-sim-tra-gop": { request: undefined; query: { "userId"?: string }; response: InstallmentSimViewModel[] };
  "POST /api/noti/get-my-noti": { request: string; query: Record<string, never>; response: NotificationModelResponseDataViewModel };
  "POST /api/noti/read-noti": { request: ReadNotification; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/create-post": { request: PostCreateRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/get-all-post": { request: GetPostRequest; query: Record<string, never>; response: PostViewModelResponseDataViewModel };
  "POST /api/post/get-images-of-post": { request: GetImageRequest; query: Record<string, never>; response: PostImageViewModelResponseDataViewModel };
  "POST /api/post/create-post-comment": { request: PostCmtCreateRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/get-comments-of-post": { request: GetCommentRequest; query: Record<string, never>; response: PostCommentViewModelResponseDataViewModel };
  "POST /api/post/like-post": { request: PostLikeRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/unlike-post": { request: PostLikeRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/get-post-like": { request: GetLikeRequest; query: Record<string, never>; response: PostLikeViewModelResponseDataViewModel };
  "POST /api/post/get-post-comment-count": { request: PostLikeRequestModel; query: Record<string, never>; response: CommentCountViewModelResponseDataModel };
  "POST /api/post/report-post": { request: ReportPostRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/post/block-user": { request: BlockUserRequestModel; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/sim/search": { request: SearchSIMRequest; query: Record<string, never>; response: SimOnAppModel[] };
  "POST /api/sim/search-sim": { request: SearchSIMRequest; query: Record<string, never>; response: SimOnAppModel[] };
  "POST /api/sim/search-owner-of-sim": { request: SearchOwnerOfSimRequest; query: Record<string, never>; response: OwnerOfSimViewModel[] };
  "POST /api/sim/search-sim-data": { request: SearchSIMDataOnAppRequest; query: Record<string, never>; response: SimOnAppModel[] };
  "POST /api/sim/search-sim-of-agent": { request: SearchSIMOfAgentOnAppRequest; query: Record<string, never>; response: SimOnAppModel[] };
  "POST /api/sim/mysims": { request: MySimsRequest; query: Record<string, never>; response: SimOnAppModel[] };
  "POST /api/sim/create-order": { request: CreateSimOrderRequest; query: Record<string, never>; response: Int32ResponseDataModel };
  "POST /api/sim/create-order-in-cart": { request: OrderSimInCart; query: Record<string, never>; response: Int32ResponseDataModel };
  "POST /api/sim/create-simdata-order": { request: OrderSIMDataOnHomeModel; query: Record<string, never>; response: Int32ResponseDataModel };
  "POST /api/sim/cancel-order": { request: number; query: Record<string, never>; response: StringResponseDataModel };
  "POST /api/sim/all-orders-list": { request: undefined; query: Record<string, never>; response: SIMOrderViewAPIModelResponseDataViewModel };
  "GET /api/sim/all-network-infos": { request: undefined; query: Record<string, never>; response: SIMNetworkViewModel[] };
  "GET /api/sim/all-simtype-infos": { request: undefined; query: Record<string, never>; response: TypeOfSIMViewModel[] };
  "GET /api/sim/sim-flash-sale": { request: undefined; query: Record<string, never>; response: FlashSaleModel };
  "GET /api/sim/sim-sale-on-day": { request: undefined; query: Record<string, never>; response: SIMViewOnApp[] };
  "GET /api/sim/sim-last-update": { request: undefined; query: Record<string, never>; response: SIMViewOnApp[] };
  "GET /api/sim/package-of-sim-data": { request: undefined; query: Record<string, never>; response: ProductTypeModel[] };
  "GET /api/sim/get-country": { request: undefined; query: Record<string, never>; response: CountryModels[] };
  "POST /api/sim/sim-of-user": { request: undefined; query: Record<string, never>; response: SimInfoOfUserModel };
  "GET /api/sim/get-data-sim": { request: undefined; query: Record<string, never>; response: ProductTypeOfSimData[] };
  "GET /api/sim/get-tourist-sim": { request: undefined; query: Record<string, never>; response: ProductTypeOfSimData[] };
  "POST /api/sim-phong-thuy/dinh-gia-sim": { request: undefined; query: { "simNumber"?: string }; response: number };
  "POST /api/sim-phong-thuy/tim-sim-phong-thuy": { request: TimSimPhongThuyRequestModel; query: Record<string, never>; response: TimSimPhongThuyResponseModel };
  "POST /api/sim-phong-thuy/xem-diem-sim": { request: XemDiemSimRequestModel; query: Record<string, never>; response: XemDiemSimrResponseModel };
  "POST /api/vnpt/cac-goi-cho-thue-bao-vnpt": { request: string; query: Record<string, never>; response: GetAvailablePersonalizedPackages_DATA_ITEM[] };
  "GET /security/getMessage": { request: undefined; query: Record<string, never>; response: undefined };
}
