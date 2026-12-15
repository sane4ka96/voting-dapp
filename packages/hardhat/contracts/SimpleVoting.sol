// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleVoting {
    uint256 public votesFor;
    uint256 public votesAgainst;
    mapping(address => bool) public hasVoted;

    event Voted(address indexed voter, bool support);

    function vote(bool support) external {
        require(!hasVoted[msg.sender], "Already voted");
        hasVoted[msg.sender] = true;
        if (support) {
            votesFor++;
        } else {
            votesAgainst++;
        }
        emit Voted(msg.sender, support);
    }

    function getVotes() external view returns (uint256, uint256) {
        return (votesFor, votesAgainst);
    }
}
