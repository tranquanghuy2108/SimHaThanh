using Commons.Enums;
using Commons.Helper;
using EFCoreMySQL.EntityModels;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Models.Requests;
using Models.Responses;
using Models.ViewModels;
using Repositories.Implement;
using Repositories.Interface;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace WebSIMAPI.Controllers
{
    [Route("api/sim")]
    [ApiController]
    [Authorize]
    public class SIMController : ControllerBase
    {
        private readonly ISIMRepository _simRepository;
        private readonly IAppContentRepository _appContentRepository;
        private readonly ISIMOrderRepository _simOrderRepository;
        private readonly ISystemConfigRepository _systemConfigRepository;

        public SIMController(
            ISIMRepository repository,
            ISIMOrderRepository simOrderRepository,
            IAppContentRepository appContentRepository,
            ISystemConfigRepository systemConfigRepository
        )
        {
            _simRepository = repository;
            _simOrderRepository = simOrderRepository;
            _appContentRepository = appContentRepository;
            _systemConfigRepository = systemConfigRepository;
        }

        // GET: api/<SIMController>
        [AllowAnonymous]
        [HttpPost("search")]
        [ProducesResponseType(typeof(List<SimOnAppModel>), 200)]
        public List<SimOnAppModel> SearchSIM([FromBody] SearchSIMRequest request)
        {
            if (request.pageIndex <= 0)
                request.pageIndex = 1;
            if (request.pageSize <= 0)
                request.pageSize = 50;

            return _simRepository.GetSIMAPI(request);
        }

        [AllowAnonymous]
        [HttpPost("search-sim")]
        [ProducesResponseType(typeof(List<SimOnAppModel>), 200)]
        public List<SimOnAppModel> SearchSIMOnApp([FromBody] SearchSIMRequest request)
        {
            if (request.pageIndex <= 0)
                request.pageIndex = 1;
            if (request.pageSize <= 0)
                request.pageSize = 50;

            request.userId = Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)
                ? userId
                : null;
            return _simRepository.SearchSIMOnApp(request);
        }

        [HttpPost("search-owner-of-sim")]
        [ProducesResponseType(typeof(List<OwnerOfSimViewModel>), 200)]
        public IActionResult SearchOwnerOfSim([FromBody] SearchOwnerOfSimRequest request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();

            request.UserId = userId;
            return Ok(_simRepository.SearchOwnerOfSim(request));
        }

        // GET: api/<SIMController>
        [AllowAnonymous]
        [HttpPost("search-sim-data")]
        [ProducesResponseType(typeof(List<SimOnAppModel>), 200)]
        public List<SimOnAppModel> SearchSIMDataOnApp([FromBody] SearchSIMDataOnAppRequest request)
        {
            if (request.pageIndex == 0)
                request.pageIndex = 1;
            if (request.pageSize == 0)
                request.pageSize = 50;

            return _simRepository.GetSIMDataOnAppAPI(request).Data;
        }

        // GET: api/<SIMController>
        [HttpPost("search-sim-of-agent")]
        [ProducesResponseType(typeof(List<SimOnAppModel>), 200)]
        public ActionResult<List<SimOnAppModel>> SearchSimOfAgent(
            [FromBody] SearchSIMOfAgentOnAppRequest request
        )
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();

            if (request.pageIndex <= 0)
                request.pageIndex = 1;
            if (request.pageSize <= 0)
                request.pageSize = 50;

            request.userId = userId;
            return Ok(_simRepository.SearchSimOfAgent(request));
        }

        [HttpPost("mysims")]
        [ProducesResponseType(typeof(List<SimOnAppModel>), 200)]
        [ProducesResponseType(400)]
        [ProducesResponseType(401)]
        [ProducesResponseType(403)]
        public ActionResult<List<SimOnAppModel>> GetMySims([FromBody] MySimsRequest request)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            if (request.userId == Guid.Empty) return BadRequest("userId is required.");
            if (request.userId != userId) return Forbid();
            if (!Enum.IsDefined(request.simOnAppStatus))
                return BadRequest("simOnAppStatus is invalid.");

            if (request.pageIndex <= 0) request.pageIndex = 1;
            if (request.pageSize <= 0) request.pageSize = 50;

            return Ok(_simRepository.GetMySims(request));
        }

        //
        [AllowAnonymous]
        [HttpPost("create-order")]
        [ProducesResponseType(typeof(ResponseDataModel<int>), 200)]
        public ResponseDataModel<int> CreateSimOrder([FromBody] CreateSimOrderRequest request)
        {
            if (request.PaymentType != PaymentType.COD && request.PaymentType != PaymentType.Online)
                return new() { Code = "0", Message = "Phương thức thanh toán không hợp lệ." };

            var authenticated = Guid.TryParse(User.FindFirst("Id")?.Value, out var userId);
            var model = new SIMOrderModel
            {
                simInOrders = request.simInOrders.Select(x => new SimInOrder
                {
                    simId = x.simId,
                    usingEsim = x.usingEsim,
                }).ToList(),
                Name = request.Name,
                PhoneNum = request.PhoneNum,
                Address = request.Address,
                Note = request.Note,
                PaymentType = request.PaymentType,
                UserBuyId = authenticated ? userId : new Guid("08dc44ac-5797-4335-8ea0-3a97bd9a08e5"),
                UserId = authenticated ? userId : null,
            };
            var result = _simOrderRepository.CreateSIMOrder(model);

            if (result.Code == "1")
            {
                var simInfo = _simRepository.GetSIMInfo(model.simInOrders[0].simId);
                _ = TelegramHelper.SendMessage(
                    -4286160390,
                    "Sim số: " + simInfo.Number + " vừa được đặt qua app simhathanh"
                );
            }

            return result;
        }

        [HttpPost("create-order-in-cart")]
        [ProducesResponseType(typeof(ResponseDataModel<int>), 200)]
        public ResponseDataModel<int> CreateOrderInCart([FromBody] OrderSimInCart request)
        {
            ResponseDataModel<int> resp = new();
            SIMOrderModel model = new SIMOrderModel();
            List<SimInOrder> simIds = new();
            List<int> ids = new();
            foreach (var item in request.ItemInCarts)
            {
                if (item.Type == SIMProductType.Normal)
                {
                    if (item.Qty != 1)
                        return new() { Code = "-2", Message = "Số lượng SIM trong giỏ hàng không hợp lệ." };
                    simIds.Add(
                        new()
                        {
                            simId = item.Id,
                            usingEsim = item.Esim,
                        }
                    );
                }
                else
                {
                    ids = _simRepository.GetSimIdsRandom(item.Qty, item.Id);
                    if (ids.Count != item.Qty)
                    {
                        resp.Code = "-2";
                        resp.Message =
                            "Không đủ sim "
                            + item.Name
                            + " để đặt hàng. Vui lòng kiểm tra lại giỏ hàng!";
                        return resp;
                    }
                    else
                    {
                        foreach (var simId in ids)
                        {
                            simIds.Add(
                                new()
                                {
                                    simId = simId,
                                    usingEsim = item.Esim,
                                }
                            );
                        }
                    }
                }
            }

            model.simInOrders = simIds;
            model.PhoneNum = request.CusPhone;
            model.Address = request.CusAddress + " - " + request.CusProvince;
            model.Note = "Đặt sim qua web (" + request.CusName + ") - " + request.CusNote;
            model.Name = request.CusName;
            if (Guid.TryParse(User.FindFirst("Id")?.Value, out var cartBuyerId))
            {
                model.UserBuyId = cartBuyerId;
                model.UserId = cartBuyerId;
            }
            else
            {
                model.UserBuyId = new Guid("08dc44ac-5797-4335-8ea0-3a97bd9a08e5");
            }
            if (request.PaymentMethod == 0)
            {
                model.PaymentType = PaymentType.COD;
            }
            else
            {
                model.PaymentType = PaymentType.Online;
            }

            resp = _simOrderRepository.CreateSIMOrder(model);
            //if (resp.Code == "1")
            //    _ = TelegramHelper.SendMessage(
            //        -4286160390,
            //        "Sim số: "
            //            + string.Join(',', request.ItemInCarts.Select(x => x.Name).ToList())
            //            + " vừa được đặt qua web simhathanh.vn"
            //    );

            return resp;
        }

        [HttpPost("create-simdata-order")]
        [ProducesResponseType(typeof(ResponseDataModel<int>), 200)]
        public ResponseDataModel<int> CreateSimDataOrder([FromBody] OrderSIMDataOnHomeModel request)
        {
            SIMOrderModel model = new SIMOrderModel();
            List<SimInOrder> simInOrders = new List<SimInOrder>();
            if (String.IsNullOrEmpty(request.SimIds))
            {
                var simDataIds = _simRepository.GetSimIdsRandom(
                    request.Amount,
                    request.ProductTypeId
                );
                if (simDataIds.Count != request.Amount)
                {
                    ResponseDataModel<int> resp = new();
                    resp.Code = "-2";
                    resp.Message = "Không đủ sim data để đặt hàng. Vui lòng kiểm tra lại!";
                    return resp;
                }
                else
                {
                    foreach (var simId in simDataIds)
                    {
                        simInOrders.Add(
                            new SimInOrder()
                            {
                                simId = simId,
                                usingEsim = request.BuyEsim,
                            }
                        );
                    }
                }
            }
            else
            {
                foreach (var value in request.SimIds.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries))
                {
                    if (!int.TryParse(value, out var simId) || simId <= 0)
                        return new() { Code = "0", Message = "Danh sách SIM không hợp lệ." };
                    simInOrders.Add(new SimInOrder { simId = simId, usingEsim = request.BuyEsim });
                }
            }
            var productType = _simRepository.GetProductTypeById(request.ProductTypeId);
            model.simInOrders = simInOrders;
            model.PhoneNum = request.CusPhone;
            model.Address = request.CusAddress + " - " + request.CusProvince;
            model.Note = "Đặt sim qua app: (" + request.CusName + ") - " + request.CusNote;
            if (request.BuyEsim)
            {
                model.Note += " - Mua eSim";
            }
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var dataBuyerId))
                return new() { Code = "0", Message = "Không xác định được tài khoản." };
            model.UserBuyId = dataBuyerId;
            model.UserId = dataBuyerId;
            model.Name = request.CusName;
            if (request.PaymentMethod == 0)
            {
                model.PaymentType = PaymentType.COD;
            }
            else
            {
                model.PaymentType = PaymentType.Online;
            }

            var result = _simOrderRepository.CreateSIMOrder(model);
            if (result.Code == "1")
                _ = TelegramHelper.SendMessage(
                    -4286160390,
                    "Sim " + productType.Name + " vừa được đặt qua app simhathanh"
                );

            return result;
        }

        //
        [HttpPost("cancel-order")]
        [ProducesResponseType(typeof(ResponseDataModel<string>), 200)]
        public IActionResult CancelSimOrder([FromBody] int id)
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();

            var result = _simOrderRepository.CancelOrderForUser(id, userId);
            return result.Code == "1" ? Ok(result) : NotFound(result);
        }

        [HttpPost("all-orders-list")]
        [ProducesResponseType(typeof(ResponseDataViewModel<SIMOrderViewAPIModel>), 200)]
        public IActionResult GetOrdersList()
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            return Ok(_simOrderRepository.GetSIMOrderApp(userId));
        }

        // GET api/<SIMController>
        [AllowAnonymous]
        [HttpGet("all-network-infos")]
        [ProducesResponseType(typeof(List<SIMNetworkViewModel>), 200)]
        public List<SIMNetworkViewModel> GetNetworkInfos()
        {
            return _simRepository.GetSIMNetwork();
        }

        [AllowAnonymous]
        [HttpGet("all-simtype-infos")]
        [ProducesResponseType(typeof(List<TypeOfSIMViewModel>), 200)]
        public List<TypeOfSIMViewModel> GetSimTypekInfos()
        {
            return _simRepository.GetTypeOfSIM();
        }

        [AllowAnonymous]
        [HttpGet("sim-flash-sale")]
        [ProducesResponseType(typeof(FlashSaleModel), 200)]
        public FlashSaleModel GetSimFlashSale()
        {
            return _appContentRepository.GetCurentFlashSale();
        }

        [AllowAnonymous]
        [HttpGet("sim-sale-on-day")]
        [ProducesResponseType(typeof(List<SIMViewOnApp>), 200)]
        public List<SIMViewOnApp> GetSimSaleOnDay()
        {
            return _simRepository.GetSIMSaleOnDay();
        }

        [AllowAnonymous]
        [HttpGet("sim-last-update")]
        [ProducesResponseType(typeof(List<SIMViewOnApp>), 200)]
        public List<SIMViewOnApp> GetSimLastUpdate()
        {
            return _simRepository.GetSIMLastUpdate();
        }

        [AllowAnonymous]
        [HttpGet("package-of-sim-data")]
        [ProducesResponseType(typeof(List<ProductTypeModel>), 200)]
        public List<ProductTypeModel> GetProductTypeOfSimData()
        {
            return _simRepository.GetProductTypeOfSimData();
        }

        [AllowAnonymous]
        [HttpGet("get-country")]
        [ProducesResponseType(typeof(List<CountryModels>), 200)]
        public List<CountryModels> GetCountry()
        {
            return _systemConfigRepository.GetCountry().Data;
        }

        [HttpPost("sim-of-user")]
        [ProducesResponseType(typeof(SimInfoOfUserModel), 200)]
        public IActionResult GetSimInfoOfUser()
        {
            if (!Guid.TryParse(User.FindFirst("Id")?.Value, out var userId)) return Unauthorized();
            return Ok(_simRepository.GetSimInfoOfUser(userId));
        }

        [AllowAnonymous]
        [HttpGet("get-data-sim")]
        [ProducesResponseType(typeof(List<ProductTypeOfSimData>), 200)]
        public List<ProductTypeOfSimData> GetDataSim()
        {
            return _simOrderRepository.GetListSimData();
        }

        [AllowAnonymous]
        [HttpGet("get-tourist-sim")]
        [ProducesResponseType(typeof(List<ProductTypeOfSimData>), 200)]
        public List<ProductTypeOfSimData> GetTouristSim()
        {
            return _simOrderRepository.GetListTouristSim();
        }
    }
}
