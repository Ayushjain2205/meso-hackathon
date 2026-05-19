// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/// @title CallItEscrow — parimutuel Yes/No bets in MUSD for private friend groups
contract CallItEscrow is ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 public constant MIN_BET = 1 ether;
    uint256 public constant MAX_BET = 20 ether;
    uint256 public constant MAX_PARTICIPANTS = 20;
    uint256 public constant PROTOCOL_FEE_BPS = 300;
    uint256 public constant MEZO_PERK_THRESHOLD = 100 ether;

    uint8 public constant STATUS_OPEN = 0;
    uint8 public constant STATUS_SETTLED = 1;

    IERC20 public immutable musd;
    IERC20 public immutable mezo;

    struct Call {
        address host;
        bytes32 questionHash;
        uint64 closesAt;
        uint8 status;
        uint8 winningSide;
        uint256 yesPool;
        uint256 noPool;
    }

    uint256 public nextCallId;
    mapping(uint256 => Call) public calls;
    mapping(uint256 => mapping(uint8 => mapping(address => uint256))) public stakes;
    mapping(uint256 => mapping(address => bool)) public hasStaked;
    mapping(uint256 => mapping(address => uint256)) public feeBpsAtBet;
    mapping(uint256 => address[]) public participants;
    mapping(uint256 => mapping(address => bool)) public isParticipant;

    event CallCreated(
        uint256 indexed id,
        address indexed host,
        bytes32 questionHash,
        uint64 closesAt
    );
    event BetPlaced(
        uint256 indexed id,
        address indexed user,
        uint8 side,
        uint256 amount
    );
    event Settled(uint256 indexed id, uint8 winningSide, uint256 winnerPool);

    error InvalidSide();
    error InvalidAmount();
    error NotHost();
    error CallNotOpen();
    error CallClosed();
    error AlreadyStaked();
    error MaxParticipants();
    error EmptyPool();
    error TransferFailed();

    constructor(address musd_, address mezo_) {
        require(musd_ != address(0), "MUSD required");
        musd = IERC20(musd_);
        mezo = IERC20(mezo_);
    }

    function createCall(bytes32 questionHash, uint64 closesAt)
        external
        returns (uint256 id)
    {
        require(closesAt > block.timestamp, "closesAt in past");
        id = nextCallId++;
        calls[id] = Call({
            host: msg.sender,
            questionHash: questionHash,
            closesAt: closesAt,
            status: STATUS_OPEN,
            winningSide: 0,
            yesPool: 0,
            noPool: 0
        });
        emit CallCreated(id, msg.sender, questionHash, closesAt);
    }

    function placeBet(uint256 id, uint8 side, uint256 amount) external nonReentrant {
        if (side > 1) revert InvalidSide();
        if (amount < MIN_BET || amount > MAX_BET) revert InvalidAmount();

        Call storage c = calls[id];
        if (c.status != STATUS_OPEN) revert CallNotOpen();
        if (block.timestamp >= c.closesAt) revert CallClosed();
        if (hasStaked[id][msg.sender]) revert AlreadyStaked();

        if (!isParticipant[id][msg.sender]) {
            if (participants[id].length >= MAX_PARTICIPANTS) revert MaxParticipants();
            participants[id].push(msg.sender);
            isParticipant[id][msg.sender] = true;
        }

        uint256 feeBps = PROTOCOL_FEE_BPS;
        if (address(mezo) != address(0) && mezo.balanceOf(msg.sender) >= MEZO_PERK_THRESHOLD) {
            feeBps = 0;
        }
        feeBpsAtBet[id][msg.sender] = feeBps;

        musd.safeTransferFrom(msg.sender, address(this), amount);

        hasStaked[id][msg.sender] = true;
        stakes[id][side][msg.sender] = amount;
        if (side == 0) {
            c.yesPool += amount;
        } else {
            c.noPool += amount;
        }

        emit BetPlaced(id, msg.sender, side, amount);
    }

    function settle(uint256 id, uint8 winningSide) external nonReentrant {
        if (winningSide > 1) revert InvalidSide();

        Call storage c = calls[id];
        if (msg.sender != c.host) revert NotHost();
        if (c.status != STATUS_OPEN) revert CallNotOpen();

        uint256 winningPool = winningSide == 0 ? c.yesPool : c.noPool;
        uint256 losingPool = winningSide == 0 ? c.noPool : c.yesPool;
        uint256 totalPot = winningPool + losingPool;
        if (totalPot == 0) revert EmptyPool();

        uint256 totalFees;
        address[] memory addrs = participants[id];
        for (uint256 i = 0; i < addrs.length; i++) {
            address user = addrs[i];
            uint8 side = stakes[id][0][user] > 0 ? 0 : 1;
            uint256 stakeAmt = stakes[id][side][user];
            uint256 feeBps = feeBpsAtBet[id][user];
            totalFees += (stakeAmt * feeBps) / 10_000;
        }

        uint256 winnerPot = totalPot - totalFees;
        c.status = STATUS_SETTLED;
        c.winningSide = winningSide;

        for (uint256 i = 0; i < addrs.length; i++) {
            address user = addrs[i];
            uint8 side = stakes[id][0][user] > 0 ? 0 : 1;
            if (side != winningSide) continue;
            uint256 stakeAmt = stakes[id][side][user];
            uint256 payout = (winnerPot * stakeAmt) / winningPool;
            if (payout > 0) {
                musd.safeTransfer(user, payout);
            }
        }

        emit Settled(id, winningSide, winnerPot);
        losingPool; // silence unused when only one side
    }

    function getCall(uint256 id)
        external
        view
        returns (
            address host,
            bytes32 questionHash,
            uint64 closesAt,
            uint8 status,
            uint8 winningSide,
            uint256 yesPool,
            uint256 noPool
        )
    {
        Call storage c = calls[id];
        return (
            c.host,
            c.questionHash,
            c.closesAt,
            c.status,
            c.winningSide,
            c.yesPool,
            c.noPool
        );
    }

    function participantCount(uint256 id) external view returns (uint256) {
        return participants[id].length;
    }
}
