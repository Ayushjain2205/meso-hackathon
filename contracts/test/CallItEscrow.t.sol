// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Test} from "forge-std/Test.sol";
import {CallItEscrow} from "../src/CallItEscrow.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract CallItEscrowTest is Test {
    CallItEscrow public escrow;
    MockERC20 public musd;
    MockERC20 public mezo;

    address public host = address(0x1);
    address public alice = address(0x2);
    address public bob = address(0x3);

    bytes32 public constant QUESTION = keccak256("Pizza before 8?");

    function setUp() public {
        musd = new MockERC20("MUSD", "MUSD");
        mezo = new MockERC20("MEZO", "MEZO");
        escrow = new CallItEscrow(address(musd), address(mezo));

        musd.mint(host, 1000 ether);
        musd.mint(alice, 1000 ether);
        musd.mint(bob, 1000 ether);
        mezo.mint(alice, 200 ether);

        vm.prank(host);
        musd.approve(address(escrow), type(uint256).max);
        vm.prank(alice);
        musd.approve(address(escrow), type(uint256).max);
        vm.prank(bob);
        musd.approve(address(escrow), type(uint256).max);
    }

    function test_createCall() public {
        vm.prank(host);
        uint256 id = escrow.createCall(QUESTION, uint64(block.timestamp + 1 hours));
        assertEq(id, 0);

        (
            address h,
            bytes32 q,
            ,
            uint8 status,
            ,
            uint256 yes,
            uint256 no
        ) = escrow.getCall(0);
        assertEq(h, host);
        assertEq(q, QUESTION);
        assertEq(status, 0);
        assertEq(yes, 0);
        assertEq(no, 0);
    }

    function test_placeBet_and_pools() public {
        uint256 id = _createCall();

        vm.prank(alice);
        escrow.placeBet(id, 0, 3 ether);

        vm.prank(bob);
        escrow.placeBet(id, 1, 5 ether);

        (, , , , , uint256 yes, uint256 no) = escrow.getCall(id);
        assertEq(yes, 3 ether);
        assertEq(no, 5 ether);
    }

    function test_settle_yes_wins() public {
        uint256 id = _createCall();

        vm.prank(alice);
        escrow.placeBet(id, 0, 6 ether);

        vm.prank(bob);
        escrow.placeBet(id, 1, 4 ether);

        uint256 aliceBefore = musd.balanceOf(alice);
        uint256 bobBefore = musd.balanceOf(bob);

        vm.prank(host);
        escrow.settle(id, 0);

        assertGt(musd.balanceOf(alice), aliceBefore);
        assertEq(musd.balanceOf(bob), bobBefore);
    }

    function test_nonHostCannotSettle() public {
        uint256 id = _createCall();
        vm.prank(alice);
        escrow.placeBet(id, 0, 1 ether);

        vm.prank(alice);
        vm.expectRevert(CallItEscrow.NotHost.selector);
        escrow.settle(id, 0);
    }

    function test_cannotBetTwice() public {
        uint256 id = _createCall();
        vm.prank(alice);
        escrow.placeBet(id, 0, 1 ether);

        vm.prank(alice);
        vm.expectRevert(CallItEscrow.AlreadyStaked.selector);
        escrow.placeBet(id, 1, 1 ether);
    }

    function test_cannotBetAfterClose() public {
        uint256 id = _createCall();
        vm.warp(block.timestamp + 2 hours);

        vm.prank(alice);
        vm.expectRevert(CallItEscrow.CallClosed.selector);
        escrow.placeBet(id, 0, 1 ether);
    }

    function _createCall() internal returns (uint256 id) {
        vm.prank(host);
        id = escrow.createCall(QUESTION, uint64(block.timestamp + 1 hours));
    }
}
