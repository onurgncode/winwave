// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title WinWave - Tahmin Oyunu Kontratı
 * @dev Base ekosistemi üzerinde çalışan tahmin oyunu
 * @author Developer
 */
contract WinWave is ReentrancyGuard, Ownable {
    using Counters for Counters.Counter;

    // Oyun ana hesabı
    address public constant GAME_ACCOUNT = 0xda4eb33770198f0beD46A222BCFc8345b28CC2a0;
    
    // Minimum bahis miktarı (0.001 ETH)
    uint256 public constant MIN_BET = 0.001 ether;
    
    // Platform komisyonu (%5)
    uint256 public constant PLATFORM_FEE = 500; // %5 = 500 basis points
    uint256 public constant BASIS_POINTS = 10000;

    struct Poll {
        uint256 id;
        string question;
        string[] options;
        uint256 endTime;
        uint256 totalBets;
        uint256 winningOption;
        bool isResolved;
        bool isActive;
        address creator;
        uint256 totalPool;
        mapping(uint256 => uint256) optionBets; // option index => total bet amount
        mapping(address => mapping(uint256 => uint256)) userBets; // user => option index => bet amount
    }

    struct UserBet {
        uint256 pollId;
        uint256 optionIndex;
        uint256 amount;
        uint256 timestamp;
    }

    Counters.Counter private _pollIds;
    
    mapping(uint256 => Poll) public polls;
    mapping(address => UserBet[]) public userBets;
    mapping(address => uint256) public userTotalBets;
    mapping(address => uint256) public userWinnings;

    event PollCreated(uint256 indexed pollId, string question, address indexed creator);
    event BetPlaced(uint256 indexed pollId, address indexed user, uint256 optionIndex, uint256 amount);
    event PollResolved(uint256 indexed pollId, uint256 winningOption, uint256 totalPool);
    event WinningsClaimed(address indexed user, uint256 amount);
    event EmergencyWithdraw(address indexed user, uint256 amount);

    modifier pollExists(uint256 pollId) {
        require(pollId > 0 && pollId <= _pollIds.current(), "Poll does not exist");
        _;
    }

    modifier pollActive(uint256 pollId) {
        require(polls[pollId].isActive, "Poll is not active");
        _;
    }

    modifier pollNotResolved(uint256 pollId) {
        require(!polls[pollId].isResolved, "Poll already resolved");
        _;
    }

    modifier pollEnded(uint256 pollId) {
        require(block.timestamp >= polls[pollId].endTime, "Poll not ended yet");
        _;
    }

    constructor() Ownable() {}

    /**
     * @dev Yeni anket oluştur
     * @param question Anket sorusu
     * @param options Seçenekler dizisi
     * @param durationInHours Anket süresi (saat)
     */
    function createPoll(
        string memory question,
        string[] memory options,
        uint256 durationInHours
    ) external returns (uint256) {
        require(bytes(question).length > 0, "Question cannot be empty");
        require(options.length >= 2, "Must have at least 2 options");
        require(options.length <= 10, "Cannot have more than 10 options");
        require(durationInHours >= 1, "Duration must be at least 1 hour");
        require(durationInHours <= 168, "Duration cannot exceed 1 week");

        _pollIds.increment();
        uint256 pollId = _pollIds.current();

        Poll storage newPoll = polls[pollId];
        newPoll.id = pollId;
        newPoll.question = question;
        newPoll.options = options;
        newPoll.endTime = block.timestamp + (durationInHours * 1 hours);
        newPoll.creator = msg.sender;
        newPoll.isActive = true;

        emit PollCreated(pollId, question, msg.sender);
        return pollId;
    }

    /**
     * @dev Ankete bahis yap
     * @param pollId Anket ID'si
     * @param optionIndex Seçenek indeksi
     */
    function placeBet(uint256 pollId, uint256 optionIndex) 
        external 
        payable 
        nonReentrant 
        pollExists(pollId) 
        pollActive(pollId) 
        pollNotResolved(pollId)
    {
        Poll storage poll = polls[pollId];
        require(block.timestamp < poll.endTime, "Poll has ended");
        require(optionIndex < poll.options.length, "Invalid option index");
        require(msg.value >= MIN_BET, "Bet amount too low");

        // Kullanıcının daha önce bu ankete bahis yapıp yapmadığını kontrol et
        require(poll.userBets[msg.sender][optionIndex] == 0, "Already bet on this option");

        // Bahis bilgilerini kaydet
        poll.userBets[msg.sender][optionIndex] = msg.value;
        poll.optionBets[optionIndex] += msg.value;
        poll.totalBets += 1;
        poll.totalPool += msg.value;

        // Kullanıcı bahis geçmişini kaydet
        userBets[msg.sender].push(UserBet({
            pollId: pollId,
            optionIndex: optionIndex,
            amount: msg.value,
            timestamp: block.timestamp
        }));

        userTotalBets[msg.sender] += msg.value;

        emit BetPlaced(pollId, msg.sender, optionIndex, msg.value);
    }

    /**
     * @dev Anketi sonuçlandır (sadece owner)
     * @param pollId Anket ID'si
     * @param winningOption Kazanan seçenek indeksi
     */
    function resolvePoll(uint256 pollId, uint256 winningOption) 
        external 
        onlyOwner 
        pollExists(pollId) 
        pollActive(pollId) 
        pollNotResolved(pollId) 
        pollEnded(pollId)
    {
        Poll storage poll = polls[pollId];
        require(winningOption < poll.options.length, "Invalid winning option");

        poll.winningOption = winningOption;
        poll.isResolved = true;
        poll.isActive = false;

        emit PollResolved(pollId, winningOption, poll.totalPool);
    }

    /**
     * @dev Kazançları talep et
     * @param pollId Anket ID'si
     */
    function claimWinnings(uint256 pollId) 
        external 
        nonReentrant 
        pollExists(pollId)
    {
        Poll storage poll = polls[pollId];
        require(poll.isResolved, "Poll not resolved yet");
        require(poll.userBets[msg.sender][poll.winningOption] > 0, "No winning bet");

        uint256 betAmount = poll.userBets[msg.sender][poll.winningOption];
        uint256 winnings = calculateWinnings(pollId, msg.sender);

        require(winnings > 0, "No winnings to claim");

        // Kazançları sıfırla
        poll.userBets[msg.sender][poll.winningOption] = 0;
        userWinnings[msg.sender] += winnings;

        // Kazançları gönder
        (bool success, ) = msg.sender.call{value: winnings}("");
        require(success, "Failed to send winnings");

        emit WinningsClaimed(msg.sender, winnings);
    }

    /**
     * @dev Kazanç miktarını hesapla
     * @param pollId Anket ID'si
     * @param user Kullanıcı adresi
     */
    function calculateWinnings(uint256 pollId, address user) public view returns (uint256) {
        Poll storage poll = polls[pollId];
        if (!poll.isResolved) return 0;

        uint256 userBet = poll.userBets[user][poll.winningOption];
        if (userBet == 0) return 0;

        uint256 totalWinningBets = poll.optionBets[poll.winningOption];
        uint256 totalPool = poll.totalPool;
        
        // Platform komisyonu düş
        uint256 netPool = totalPool - ((totalPool * PLATFORM_FEE) / BASIS_POINTS);
        
        // Oransal kazanç hesapla
        return (userBet * netPool) / totalWinningBets;
    }

    /**
     * @dev Platform komisyonunu çek (sadece owner)
     */
    function withdrawPlatformFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No fees to withdraw");

        (bool success, ) = GAME_ACCOUNT.call{value: balance}("");
        require(success, "Failed to withdraw fees");
    }

    /**
     * @dev Acil durum çekimi (sadece owner)
     * @param user Kullanıcı adresi
     */
    function emergencyWithdraw(address user) external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No balance to withdraw");

        (bool success, ) = user.call{value: balance}("");
        require(success, "Failed to withdraw");

        emit EmergencyWithdraw(user, balance);
    }

    /**
     * @dev Anket bilgilerini getir
     * @param pollId Anket ID'si
     */
    function getPoll(uint256 pollId) external view returns (
        uint256 id,
        string memory question,
        string[] memory options,
        uint256 endTime,
        uint256 totalBets,
        uint256 winningOption,
        bool isResolved,
        bool isActive,
        address creator,
        uint256 totalPool
    ) {
        Poll storage poll = polls[pollId];
        return (
            poll.id,
            poll.question,
            poll.options,
            poll.endTime,
            poll.totalBets,
            poll.winningOption,
            poll.isResolved,
            poll.isActive,
            poll.creator,
            poll.totalPool
        );
    }

    /**
     * @dev Anket seçeneği için toplam bahis miktarını getir
     * @param pollId Anket ID'si
     * @param optionIndex Seçenek indeksi
     */
    function getOptionBets(uint256 pollId, uint256 optionIndex) external view returns (uint256) {
        return polls[pollId].optionBets[optionIndex];
    }

    /**
     * @dev Kullanıcının anket için bahis miktarını getir
     * @param pollId Anket ID'si
     * @param user Kullanıcı adresi
     * @param optionIndex Seçenek indeksi
     */
    function getUserBet(uint256 pollId, address user, uint256 optionIndex) external view returns (uint256) {
        return polls[pollId].userBets[user][optionIndex];
    }

    /**
     * @dev Toplam anket sayısını getir
     */
    function getTotalPolls() external view returns (uint256) {
        return _pollIds.current();
    }

    /**
     * @dev Kullanıcının bahis geçmişini getir
     * @param user Kullanıcı adresi
     */
    function getUserBets(address user) external view returns (UserBet[] memory) {
        return userBets[user];
    }

    /**
     * @dev Kontrat bakiyesini getir
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }

    receive() external payable {
        // ETH alımına izin ver
    }
} 